"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isGameFinal = isGameFinal;
exports.matcheTeamAndVenue = matcheTeamAndVenue;
exports.countConsecutiveMissedFtPairs = countConsecutiveMissedFtPairs;
exports.countQuarterMadeFreeThrows = countQuarterMadeFreeThrows;
exports.getLargestScoringRun = getLargestScoringRun;
exports.countQuarterMissedFreeThrows = countQuarterMissedFreeThrows;
exports.countDunks = countDunks;
exports.evaluateRule = evaluateRule;
function getHomeAndAwayCompetitors(event) {
    const list = event.competitions?.[0]?.competitors ?? [];
    return {
        home: list.find((c) => c.homeAway === "home"),
        away: list.find((c) => c.homeAway === "away"),
    };
}
function isGameFinal(event) {
    return (event.status?.type?.completed === true ||
        event.competitions?.[0]?.status?.type?.completed === true);
}
/** Checks that the team participates in this game and matches the promo's home/away restriction; 'any' allows either venue. */
function matcheTeamAndVenue(event, espnTeamId, venue) {
    const { home, away } = getHomeAndAwayCompetitors(event);
    const isHome = home?.team?.id === espnTeamId;
    const isAway = away?.team?.id === espnTeamId;
    if (!isHome && !isAway)
        return false;
    if (venue === "home")
        return isHome;
    if (venue === "away")
        return isAway;
    return true;
}
function getNumericScore(competitor) {
    return Number(competitor?.score ?? 0);
}
function getTeamNames(event) {
    const { home, away } = getHomeAndAwayCompetitors(event);
    return {
        home: home?.team?.displayName ?? "Home",
        away: away?.team?.displayName ?? "Away",
    };
}
/** Count pairs of consecutive missed free throws by `opponentEspnId` in the 2nd half (period >= 3). */
function countConsecutiveMissedFtPairs(summary, opponentEspnId) {
    let pairs = 0;
    let streak = 0;
    for (const play of summary.plays ?? []) {
        const period = play.period?.number ?? 0;
        const isOpponentFt = play.team?.id === opponentEspnId &&
            (play.type?.text ?? play.text ?? "").includes("Free Throw");
        if (period >= 3 && isOpponentFt && play.scoringPlay === false) {
            streak += 1;
            if (streak >= 2) {
                pairs += 1;
                streak = 0; // each pair triggers once (Bricken-for-Chicken tiers)
            }
        }
        else if (period >= 3 && isOpponentFt) {
            streak = 0; // made FT resets the streak
        }
    }
    return pairs;
}
/** Counts made free throws by `espnTeamId` in the given period. */
function countQuarterMadeFreeThrows(summary, espnTeamId, quarter = 4) {
    return (summary.plays ?? []).filter((play) => play.period?.number === quarter &&
        play.team?.id === espnTeamId &&
        play.scoringPlay === true &&
        (play.type?.text ?? play.text ?? "").includes("Free Throw")).length;
}
/** Points for an NFL scoring-play type (extra points are folded into the TD play). */
function nflScoringPoints(typeText) {
    if (typeText.includes("Touchdown"))
        return 6;
    if (typeText === "Field Goal Good")
        return 3;
    if (typeText.includes("Safety"))
        return 2;
    return 0;
}
/** Finds the largest unanswered scoring run by `espnTeamId`. */
function getLargestScoringRun(summary, espnTeamId) {
    let largest = 0;
    let current = 0;
    // NFL summaries expose scoringPlays instead of a flat plays list.
    if (summary.scoringPlays) {
        for (const play of summary.scoringPlays) {
            const points = nflScoringPoints(play.type?.text ?? "");
            if (points <= 0)
                continue;
            if (play.team?.id === espnTeamId) {
                current += points;
                largest = Math.max(largest, current);
            }
            else {
                current = 0;
            }
        }
        return largest;
    }
    for (const play of summary.plays ?? []) {
        const points = play.scoringPlay === true ? (play.scoreValue ?? 0) : 0;
        if (points <= 0)
            continue;
        if (play.team?.id === espnTeamId) {
            current += points;
            largest = Math.max(largest, current);
        }
        else {
            current = 0;
        }
    }
    return largest;
}
/** Counts missed free throws by `espnTeamId` in the given period. */
function countQuarterMissedFreeThrows(summary, espnTeamId, quarter = 4) {
    return (summary.plays ?? []).filter((play) => play.period?.number === quarter &&
        play.team?.id === espnTeamId &&
        play.scoringPlay === false &&
        (play.type?.text ?? play.text ?? "").includes("Free Throw")).length;
}
/** Points each team scored in the given period, as [team, opponent]. */
function getQuarterPoints(summary, espnTeamId, opponentEspnId, quarter) {
    let ours = 0;
    let theirs = 0;
    for (const play of summary.plays ?? []) {
        if (play.period?.number !== quarter || play.scoringPlay !== true)
            continue;
        const points = play.scoreValue ?? 0;
        if (play.team?.id === espnTeamId)
            ours += points;
        else if (play.team?.id === opponentEspnId)
            theirs += points;
    }
    return [ours, theirs];
}
/** ESPN id of the team that won the opening tip (gained possession on the first jump ball). */
function getTipOffWinner(summary) {
    const tip = (summary.plays ?? []).find((play) => play.period?.number === 1 &&
        (play.type?.text ?? play.text ?? "").toLowerCase().includes("jump ball"));
    return tip?.team?.id;
}
/** Numeric boxscore stat (e.g. "blocks") for `espnTeamId`. */
function getBoxscoreStat(summary, espnTeamId, statName) {
    const stats = summary.boxscore?.teams?.find((t) => t.team?.id === espnTeamId)
        ?.statistics ?? [];
    const stat = stats.find((s) => s.name?.toLowerCase() === statName);
    return Number(stat?.displayValue ?? 0) || 0;
}
/** Counts dunk scoring plays by `espnTeamId`. */
function countDunks(summary, espnTeamId) {
    return (summary.plays ?? []).filter((play) => play.team?.id === espnTeamId &&
        play.scoringPlay === true &&
        (play.type?.text ?? play.text ?? "").toLowerCase().includes("dunk")).length;
}
// ---------- NFL helpers (NFL summaries use drives.previous[].plays + scoringPlays) ----------
function getDrives(summary) {
    return summary.drives?.previous ?? [];
}
/** All plays across all drives, with the possession (offense) team id attached. */
function getNflPlays(summary) {
    const out = [];
    for (const drive of getDrives(summary)) {
        for (const play of drive.plays ?? []) {
            out.push({
                play,
                possessionTeamId: play.start?.team?.id ?? play.team?.id ?? drive.team?.id ?? "",
            });
        }
    }
    return out;
}
function getNflScoringPlays(summary, espnTeamId) {
    return (summary.scoringPlays ?? []).filter((p) => p.team?.id === espnTeamId);
}
function countNflScoringPlays(summary, espnTeamId, match) {
    return getNflScoringPlays(summary, espnTeamId).filter((p) => match(p.type?.text ?? "")).length;
}
function getThreePointersMade(summary, espnTeamId) {
    const stats = summary.boxscore?.teams?.find((t) => t.team?.id === espnTeamId)
        ?.statistics ?? [];
    const stat = stats.find((s) => s.name?.toLowerCase().includes("threepoint"));
    return Number((stat?.displayValue ?? "0").split("-")[0]) || 0;
}
// ---------- NHL helpers ----------
/** All goal plays in an NHL summary (flat plays or scoringPlays). */
function getNhlGoals(summary) {
    const out = [];
    for (const play of summary.plays ?? []) {
        const text = `${play.type?.text ?? ""} ${play.text ?? ""}`;
        if (play.scoringPlay === true || /\bgoal\b/i.test(text)) {
            out.push({ teamId: play.team?.id, text, period: play.period?.number });
        }
    }
    for (const play of summary.scoringPlays ?? []) {
        const text = `${play.type?.text ?? ""} ${play.text ?? ""}`;
        if (/\bgoal\b/i.test(text)) {
            out.push({ teamId: play.team?.id, text, period: play.period?.number });
        }
    }
    return out;
}
/** Penalty plays committed by `espnTeamId` (rough proxy for an opponent power play). */
function countNhlPenalties(summary, espnTeamId) {
    return (summary.plays ?? []).filter((play) => {
        const text = `${play.type?.text ?? ""} ${play.text ?? ""}`;
        return play.team?.id === espnTeamId && /penalt/i.test(text);
    }).length;
}
// Checks if the event matches the rule's season types
function matchesSeasonType(rule, event) {
    const seasonType = { 1: "preseason", 2: "regular", 3: "playoffs" }[event.season?.type ?? 0];
    if (seasonType && rule.seasonTypes.includes(seasonType))
        return true;
    return (rule.teamId.startsWith("nba_") &&
        rule.seasonTypes.includes("cup_knockout") &&
        (event.competitions[0]?.notes ?? []).some(({ headline }) => /^NBA Cup\s*(?:-\s*)?(?:Quarterfinals|Semifinals|Championship|Finals?)$/i.test(headline?.trim() ?? "")));
}
// Evaluates a promo rule against an ESPN game event and optional summary.
function evaluateRule(rule, event, espnTeamId, summary) {
    const { home, away } = getHomeAndAwayCompetitors(event);
    const isHome = home?.team?.id === espnTeamId;
    const ours = isHome ? home : away;
    const theirs = isHome ? away : home;
    const teamName = (isHome ? getTeamNames(event).home : getTeamNames(event).away)
        .split(" ")
        .pop() ?? "Team";
    const oppName = (isHome ? getTeamNames(event).away : getTeamNames(event).home)
        .split(" ")
        .pop() ?? "Opp";
    const scoreLine = `${teamName} ${getNumericScore(ours)} — ${oppName} ${getNumericScore(theirs)}`;
    if (!matchesSeasonType(rule, event)) {
        return { triggered: false, gameInfo: scoreLine };
    }
    switch (rule.triggerType) {
        case "win": {
            const triggered = ours?.winner === true;
            return { triggered, gameInfo: `${scoreLine} (win)` };
        }
        case "score_threshold": {
            const hit = getNumericScore(ours) >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${rule.triggerValue}+ points scored)`,
            };
        }
        case "opponent_score_under": {
            const hit = ours?.winner === true &&
                getNumericScore(theirs) < (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (win, opponent under ${rule.triggerValue})`,
            };
        }
        case "three_pointers": {
            const made = summary ? getThreePointersMade(summary, espnTeamId) : 0;
            const hit = made >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${teamName} hit ${made} three-pointers vs. ${oppName}`,
            };
        }
        case "scoring_run": {
            const run = summary ? getLargestScoringRun(summary, espnTeamId) : 0;
            const hit = run >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${teamName} had a ${run}-0 scoring run vs. ${oppName}`,
            };
        }
        case "quarter_made_ft": {
            const made = summary
                ? countQuarterMadeFreeThrows(summary, espnTeamId)
                : 0;
            const hit = made >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${teamName} made ${made} fourth-quarter free throws vs. ${oppName}`,
            };
        }
        case "team_dunks": {
            const dunks = summary ? countDunks(summary, espnTeamId) : 0;
            const hit = dunks >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${teamName} recorded ${dunks} dunks vs. ${oppName}`,
            };
        }
        case "team_blocks": {
            const blocks = summary
                ? getBoxscoreStat(summary, espnTeamId, "blocks")
                : 0;
            const hit = blocks >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${teamName} recorded ${blocks} blocks vs. ${oppName}`,
            };
        }
        case "tip_off_win": {
            const winner = summary ? getTipOffWinner(summary) : undefined;
            const hit = winner === espnTeamId;
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${hit ? teamName : oppName} won the opening tip)`,
            };
        }
        case "quarter_outscore": {
            const quarter = rule.triggerValue ?? 3;
            const [ourPts, theirPts] = summary
                ? getQuarterPoints(summary, espnTeamId, theirs?.team?.id ?? "", quarter)
                : [0, 0];
            const hit = ourPts > theirPts;
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} outscored ${oppName} ${ourPts}-${theirPts} in Q${quarter})`,
            };
        }
        case "quarter_missed_ft": {
            const missed = summary
                ? countQuarterMissedFreeThrows(summary, theirs?.team?.id ?? "")
                : 0;
            const hit = missed >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${oppName} missed ${missed} fourth-quarter free throws)`,
            };
        }
        case "team_touchdowns": {
            const tds = summary
                ? countNflScoringPlays(summary, espnTeamId, (t) => t.includes("Touchdown"))
                : 0;
            const hit = tds >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} scored ${tds} touchdowns)`,
            };
        }
        case "team_passing_td": {
            const tds = summary
                ? countNflScoringPlays(summary, espnTeamId, (t) => t === "Passing Touchdown")
                : 0;
            const hit = tds >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} threw ${tds} passing TDs)`,
            };
        }
        case "team_made_fg": {
            const fgs = summary
                ? countNflScoringPlays(summary, espnTeamId, (t) => t === "Field Goal Good")
                : 0;
            const hit = fgs >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} made ${fgs} field goals)`,
            };
        }
        case "long_field_goal": {
            const min = rule.triggerValue ?? 40;
            const longest = summary
                ? Math.max(0, ...getNflPlays(summary)
                    .filter(({ play, possessionTeamId }) => possessionTeamId === espnTeamId &&
                    play.type?.text === "Field Goal Good")
                    .map(({ play }) => play.statYardage ?? 0))
                : 0;
            return {
                triggered: longest >= min,
                gameInfo: `${scoreLine} (${teamName} hit a ${longest}-yard FG)`,
            };
        }
        case "opponent_missed_fg": {
            const missed = summary
                ? getNflPlays(summary).filter(({ play, possessionTeamId }) => possessionTeamId !== espnTeamId &&
                    play.type?.text === "Field Goal Missed").length
                : 0;
            const hit = missed >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${oppName} missed ${missed} field goals)`,
            };
        }
        case "team_sacks": {
            const sacks = summary
                ? getNflPlays(summary).filter(({ play, possessionTeamId }) => possessionTeamId !== espnTeamId && play.type?.text === "Sack").length
                : 0;
            const hit = sacks >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} defense recorded ${sacks} sacks)`,
            };
        }
        case "team_interceptions": {
            const ints = summary
                ? getNflPlays(summary).filter(({ play, possessionTeamId }) => {
                    if (possessionTeamId === espnTeamId)
                        return false;
                    const hay = `${play.type?.text ?? ""} ${play.text ?? ""}`.toLowerCase();
                    return hay.includes("intercept");
                }).length
                : 0;
            const hit = ints >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} defense intercepted ${ints} passes)`,
            };
        }
        case "third_quarter_score": {
            const scores = summary
                ? getNflScoringPlays(summary, espnTeamId).filter((p) => p.period?.number === 3).length
                : 0;
            const hit = scores >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} scored ${scores} times in the 3rd quarter)`,
            };
        }
        case "first_drive_score": {
            const ourFirst = summary
                ? getDrives(summary).find((d) => d.team?.id === espnTeamId)
                : undefined;
            const hit = ourFirst?.isScore === true;
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} ${hit ? "scored on" : "did not score on"} their opening drive)`,
            };
        }
        case "fourth_down_stop": {
            const stops = summary
                ? getDrives(summary).filter((d) => d.team?.id !== espnTeamId &&
                    (d.result ?? "").toUpperCase().includes("DOWNS")).length
                : 0;
            const hit = stops >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} defense forced ${stops} turnover(s) on downs)`,
            };
        }
        case "red_zone_stop": {
            const stops = summary
                ? getDrives(summary).filter((d) => {
                    if (d.team?.id === espnTeamId || d.isScore === true)
                        return false;
                    return (d.plays ?? []).some((p) => (p.start?.yardsToEndzone ?? 100) <= 20);
                }).length
                : 0;
            const hit = stops >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} defense made ${stops} red-zone stop(s))`,
            };
        }
        case "consecutive_missed_ft": {
            const opponentEspnId = theirs?.team?.id ?? "";
            const pairs = summary
                ? countConsecutiveMissedFtPairs(summary, opponentEspnId)
                : 0;
            const need = rule.triggerValue ?? 1;
            const hit = pairs >= need;
            return {
                triggered: hit,
                gameInfo: `${teamName} vs. ${oppName} — ${pairs * 2} consecutive missed FTs in the 2nd half`,
            };
        }
        // ---------- NHL ----------
        case "team_goals": {
            const goals = getNumericScore(ours);
            const hit = goals >= (rule.triggerValue ?? 0);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} scored ${goals} goals)`,
            };
        }
        case "shutout_win": {
            const hit = ours?.winner === true && getNumericScore(theirs) === 0;
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} shutout win)`,
            };
        }
        case "first_goal": {
            const first = summary ? getNhlGoals(summary)[0] : undefined;
            const hit = first?.teamId === espnTeamId;
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${hit ? teamName : oppName} scored first)`,
            };
        }
        case "period_goal": {
            const period = rule.triggerValue ?? 1;
            const goals = summary
                ? getNhlGoals(summary).filter((g) => g.teamId === espnTeamId && g.period === period).length
                : 0;
            const hit = goals >= 1;
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} scored ${goals} goal(s) in period ${period})`,
            };
        }
        case "same_period_goals": {
            const need = rule.triggerValue ?? 2;
            const byPeriod = new Map();
            for (const g of summary ? getNhlGoals(summary) : []) {
                if (g.teamId !== espnTeamId || g.period === undefined)
                    continue;
                byPeriod.set(g.period, (byPeriod.get(g.period) ?? 0) + 1);
            }
            const best = Math.max(0, ...byPeriod.values());
            const hit = best >= need;
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} scored ${best} goals in one period)`,
            };
        }
        case "empty_net_goal": {
            const goals = summary
                ? getNhlGoals(summary).filter((g) => g.teamId === espnTeamId && /empty.?net/i.test(g.text)).length
                : 0;
            const hit = goals >= (rule.triggerValue ?? 1);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} scored ${goals} empty-net goal(s))`,
            };
        }
        case "power_play_goal": {
            const goals = summary
                ? getNhlGoals(summary).filter((g) => g.teamId === espnTeamId && /power.?play/i.test(g.text)).length
                : 0;
            const hit = goals >= (rule.triggerValue ?? 1);
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} scored ${goals} power-play goal(s))`,
            };
        }
        case "penalty_kill": {
            // Approximation: our team took at least one penalty and the opponent
            // scored no power-play goals.
            const opponentEspnId = theirs?.team?.id ?? "";
            const penalties = summary ? countNhlPenalties(summary, espnTeamId) : 0;
            const oppPpGoals = summary
                ? getNhlGoals(summary).filter((g) => g.teamId === opponentEspnId && /power.?play/i.test(g.text)).length
                : 0;
            const hit = penalties >= (rule.triggerValue ?? 1) && oppPpGoals === 0;
            return {
                triggered: hit,
                gameInfo: `${scoreLine} (${teamName} killed ${penalties} penalt${penalties === 1 ? "y" : "ies"})`,
            };
        }
        case "special_game": {
            // Requires schedule context (e.g. "last home game of the month") that
            // isn't available from a single event — never triggers until defined.
            return { triggered: false, gameInfo: scoreLine };
        }
        default:
            return { triggered: false, gameInfo: scoreLine };
    }
}
