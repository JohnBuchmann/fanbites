"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isGameFinal = isGameFinal;
exports.matcheTeamAndVenue = matcheTeamAndVenue;
exports.countConsecutiveMissedFtPairs = countConsecutiveMissedFtPairs;
exports.countQuarterMadeFreeThrows = countQuarterMadeFreeThrows;
exports.getLargestScoringRun = getLargestScoringRun;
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
        const points = play.scoringPlay === true ? play.scoreValue ?? 0 : 0;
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
                ? getNflPlays(summary).filter(({ play, possessionTeamId }) => possessionTeamId !== espnTeamId &&
                    play.type?.text === "Sack").length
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
        default:
            return { triggered: false, gameInfo: scoreLine };
    }
}
