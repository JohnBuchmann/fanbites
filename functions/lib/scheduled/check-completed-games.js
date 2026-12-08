"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkCompletedGames = void 0;
exports.runCompletedGamesCheck = runCompletedGamesCheck;
const messaging_1 = require("firebase-admin/messaging");
const firebase_functions_1 = require("firebase-functions");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const espn_1 = require("../espn");
const evaluate_1 = require("../evaluate");
const firestore_1 = require("../firestore");
const time_1 = require("../time");
const NEEDS_SUMMARY = new Set([
    "consecutive_missed_ft",
    "three_pointers",
    "scoring_run",
    "quarter_made_ft",
    "team_dunks",
    "quarter_outscore",
    "tip_off_win",
    "team_blocks",
    "quarter_missed_ft",
    "team_touchdowns",
    "team_passing_td",
    "team_sacks",
    "team_interceptions",
    "team_made_fg",
    "opponent_missed_fg",
    "long_field_goal",
    "third_quarter_score",
    "first_drive_score",
    "fourth_down_stop",
    "red_zone_stop",
    "first_goal",
    "period_goal",
    "same_period_goals",
    "empty_net_goal",
    "power_play_goal",
    "penalty_kill",
]);
async function notify(triggeredPromo, rule, team) {
    await (0, messaging_1.getMessaging)().send({
        notification: {
            title: `The ${team.name} just earned you a reward`,
            body: `${rule.reward} at ${rule.restaurant} — claim by ${rule.claimDeadline}`,
        },
        android: {
            priority: "high",
            notification: {
                channelId: "default",
            },
        },
        data: { promoId: triggeredPromo.id, teamId: team.id },
        topic: team.id,
    });
}
/**
 * Checks for completed games and evaluates rules for each team.
 * Sends notifications when rules are triggered.
 */
async function runCompletedGamesCheck() {
    const [teams, rules] = await Promise.all([(0, firestore_1.getTeams)(), (0, firestore_1.getActiveRules)()]);
    const rulesByTeam = new Map();
    for (const rule of rules) {
        rulesByTeam.set(rule.teamId, [
            ...(rulesByTeam.get(rule.teamId) ?? []),
            rule,
        ]);
    }
    const teamByLeagueAndEspnId = new Map(teams.map((t) => [`${t.league}:${t.espnId}`, t]));
    const now = new Date();
    const DAY_MS = 24 * 60 * 60 * 1000;
    const dates = [(0, espn_1.espnDate)(now), (0, espn_1.espnDate)(new Date(now.getTime() - DAY_MS))];
    const leagues = [...new Set(teams.map((t) => t.league))];
    const events = [];
    for (const league of leagues) {
        for (const date of dates) {
            const board = await (0, espn_1.fetchScoreboard)(date, league);
            if (board?.events) {
                events.push(...board.events.map((event) => ({ league, event })));
            }
        }
    }
    let fired = 0;
    for (const { league, event } of events) {
        if (!(0, evaluate_1.isGameFinal)(event))
            continue;
        for (const competitor of event.competitions[0]?.competitors ?? []) {
            const team = teamByLeagueAndEspnId.get(`${league}:${competitor.team?.id ?? ""}`);
            if (!team)
                continue;
            const teamRules = (rulesByTeam.get(team.id) ?? []).filter((rule) => (0, evaluate_1.matcheTeamAndVenue)(event, team.espnId, rule.venue));
            if (!teamRules.length)
                continue;
            // Fetch the summary once per event/team if any rule needs it.
            const needsStats = teamRules.some((rule) => NEEDS_SUMMARY.has(rule.triggerType));
            const needsEndTime = teamRules.some((rule) => rule.claim.hoursAfterWin !== undefined);
            const summary = needsStats || needsEndTime
                ? ((await (0, espn_1.fetchSummary)(event.id, league)) ?? undefined)
                : undefined;
            if (needsStats && !summary)
                continue;
            // Real end time from play wallclocks; else detection time (at most ~1h late).
            const endedAt = (summary && (0, espn_1.gameEndedAt)(summary)) ?? now;
            for (const rule of teamRules) {
                const result = (0, evaluate_1.evaluateRule)(rule, event, team.espnId, summary);
                if (!result.triggered)
                    continue;
                const gameDate = new Date(event.date);
                const triggeredPromo = {
                    id: `${event.id}_${rule.id}`,
                    ruleId: rule.id,
                    teamId: team.id,
                    gameInfo: result.gameInfo,
                    triggeredAt: new Date().toISOString(),
                    claimBy: (0, time_1.computeClaimBy)(gameDate, rule.claim, endedAt, (0, time_1.marketTimeZone)(rule.market?.regions)).toISOString(),
                };
                const created = await (0, firestore_1.saveTriggeredPromo)(triggeredPromo);
                if (!created)
                    continue;
                try {
                    await notify(triggeredPromo, rule, team);
                }
                catch (err) {
                    firebase_functions_1.logger.error("FCM send failed", { promoId: triggeredPromo.id, err });
                }
                fired += 1;
                firebase_functions_1.logger.info("Promo triggered", {
                    promoId: triggeredPromo.id,
                    teamId: team.id,
                });
            }
        }
    }
    firebase_functions_1.logger.info(`Completed games check complete: ${events.length} events scanned, ${fired} promos triggered`);
}
exports.checkCompletedGames = (0, scheduler_1.onSchedule)({ schedule: "0 0-2,11-23 * * *", timeZone: "America/New_York" }, runCompletedGamesCheck);
