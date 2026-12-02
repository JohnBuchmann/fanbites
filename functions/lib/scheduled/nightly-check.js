"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkCompletedGames = void 0;
exports.runNightlyCheck = runNightlyCheck;
const scheduler_1 = require("firebase-functions/v2/scheduler");
const messaging_1 = require("firebase-admin/messaging");
const firebase_functions_1 = require("firebase-functions");
const espn_1 = require("../espn");
const evaluate_1 = require("../evaluate");
const firestore_1 = require("../firestore");
const time_1 = require("../time");
const NEEDS_SUMMARY = new Set(['consecutive_missed_ft', 'three_pointers']);
function topicFor(teamId) {
    return teamId; // e.g. 'nba_76ers'
}
async function notify(triggeredPromo, rule, team) {
    await (0, messaging_1.getMessaging)().send({
        notification: {
            title: `${team.city} ${team.name} triggered a reward!`,
            body: `${rule.reward} at ${rule.restaurant} — ${rule.claimDeadline}`,
        },
        data: { dealId: triggeredPromo.id, teamId: team.id },
        topic: topicFor(team.id),
    });
}
async function runNightlyCheck() {
    const [teams, rules] = await Promise.all([(0, firestore_1.getTeams)(), (0, firestore_1.getActiveRules)()]);
    const teamById = new Map(teams.map((t) => [t.id, t]));
    const rulesByTeam = new Map(rules.map((r) => [r.teamId, r]));
    const teamByEspnId = new Map(teams.map((t) => [t.espnId, t]));
    const now = new Date();
    const dates = [(0, espn_1.espnDate)(now), (0, espn_1.espnDate)(new Date(now.getTime() - 24 * 3600000))];
    const events = [];
    for (const date of dates) {
        const board = await (0, espn_1.fetchScoreboard)(date);
        if (board?.events)
            events.push(...board.events);
    }
    let fired = 0;
    for (const event of events) {
        if (!(0, evaluate_1.isGameFinal)(event))
            continue;
        for (const competitor of event.competitions[0]?.competitors ?? []) {
            const team = teamByEspnId.get(competitor.team?.id ?? '');
            if (!team)
                continue;
            const rule = rulesByTeam.get(team.id);
            if (!rule)
                continue;
            if (!(0, evaluate_1.matcheTeamAndVenue)(event, team.espnId, rule.venue))
                continue;
            let summary;
            if (NEEDS_SUMMARY.has(rule.triggerType)) {
                summary = (await (0, espn_1.fetchSummary)(event.id)) ?? undefined;
                if (!summary)
                    continue;
            }
            const result = (0, evaluate_1.evaluateRule)(rule, event, team.espnId, summary);
            if (!result.triggered)
                continue;
            const triggeredAt = new Date(event.date);
            const triggeredPromo = {
                id: `${event.id}_${rule.id}`,
                ruleId: rule.id,
                teamId: team.id,
                gameInfo: result.gameInfo,
                triggeredAt: triggeredAt.toISOString(),
                claimBy: (0, time_1.computeClaimBy)(triggeredAt, rule.claim).toISOString(),
            };
            await (0, firestore_1.saveTriggeredPromo)(triggeredPromo);
            try {
                await notify(triggeredPromo, rule, team);
            }
            catch (err) {
                firebase_functions_1.logger.error('FCM send failed', { dealId: triggeredPromo.id, err });
            }
            fired += 1;
            firebase_functions_1.logger.info('Deal triggered', { dealId: triggeredPromo.id, teamId: team.id });
        }
    }
    firebase_functions_1.logger.info(`nightlyCheck complete: ${events.length} events scanned, ${fired} deals triggered`);
}
exports.checkCompletedGames = (0, scheduler_1.onSchedule)({ schedule: '0 0-2,12-23 * * *', timeZone: 'America/New_York' }, runNightlyCheck);
