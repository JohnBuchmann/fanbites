import { getMessaging } from "firebase-admin/messaging";
import { logger } from "firebase-functions";
import { onSchedule } from "firebase-functions/v2/scheduler";

import {
  espnDate,
  fetchScoreboard,
  fetchSummary,
  gameEndedAt,
  type EspnEvent,
} from "../espn";
import { evaluateRule, isGameFinal, matcheTeamAndVenue } from "../evaluate";
import { getActiveRules, getTeams, saveTriggeredPromo } from "../firestore";
import { computeClaimBy, marketTimeZone } from "../time";
import type { LeagueId, PromoRule, Team, TriggeredPromo } from "../types";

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

async function notify(
  triggeredPromo: TriggeredPromo,
  rule: PromoRule,
  team: Team,
) {
  await getMessaging().send({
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
export async function runCompletedGamesCheck(): Promise<void> {
  const [teams, rules] = await Promise.all([getTeams(), getActiveRules()]);
  const rulesByTeam = new Map<string, PromoRule[]>();
  for (const rule of rules) {
    rulesByTeam.set(rule.teamId, [
      ...(rulesByTeam.get(rule.teamId) ?? []),
      rule,
    ]);
  }
  const teamByLeagueAndEspnId = new Map(
    teams.map((t) => [`${t.league}:${t.espnId}`, t]),
  );

  const now = new Date();
  const DAY_MS = 24 * 60 * 60 * 1000;
  const dates = [espnDate(now), espnDate(new Date(now.getTime() - DAY_MS))];
  const leagues = [...new Set(teams.map((t) => t.league))];
  const events: { league: LeagueId; event: EspnEvent }[] = [];
  for (const league of leagues) {
    for (const date of dates) {
      const board = await fetchScoreboard(date, league);
      if (board?.events) {
        events.push(...board.events.map((event) => ({ league, event })));
      }
    }
  }

  let fired = 0;
  for (const { league, event } of events) {
    if (!isGameFinal(event)) continue;
    for (const competitor of event.competitions[0]?.competitors ?? []) {
      const team = teamByLeagueAndEspnId.get(
        `${league}:${competitor.team?.id ?? ""}`,
      );
      if (!team) continue;
      const teamRules = (rulesByTeam.get(team.id) ?? []).filter((rule) =>
        matcheTeamAndVenue(event, team.espnId, rule.venue),
      );
      if (!teamRules.length) continue;

      // Fetch the summary once per event/team if any rule needs it.
      const needsStats = teamRules.some((rule) =>
        NEEDS_SUMMARY.has(rule.triggerType),
      );
      const needsEndTime = teamRules.some(
        (rule) => rule.claim.hoursAfterWin !== undefined,
      );
      const summary =
        needsStats || needsEndTime
          ? ((await fetchSummary(event.id, league)) ?? undefined)
          : undefined;
      if (needsStats && !summary) continue;
      // Real end time from play wallclocks; else detection time (at most ~1h late).
      const endedAt = (summary && gameEndedAt(summary)) ?? now;

      for (const rule of teamRules) {
        const result = evaluateRule(rule, event, team.espnId, summary);
        if (!result.triggered) continue;

        const gameDate = new Date(event.date);
        const triggeredPromo: TriggeredPromo = {
          id: `${event.id}_${rule.id}`,
          ruleId: rule.id,
          teamId: team.id,
          gameInfo: result.gameInfo,
          triggeredAt: new Date().toISOString(),
          claimBy: computeClaimBy(
            gameDate,
            rule.claim,
            endedAt,
            marketTimeZone(rule.market?.regions),
          ).toISOString(),
        };
        const created = await saveTriggeredPromo(triggeredPromo);
        if (!created) continue;
        try {
          await notify(triggeredPromo, rule, team);
        } catch (err) {
          logger.error("FCM send failed", { promoId: triggeredPromo.id, err });
        }
        fired += 1;
        logger.info("Promo triggered", {
          promoId: triggeredPromo.id,
          teamId: team.id,
        });
      }
    }
  }
  logger.info(
    `Completed games check complete: ${events.length} events scanned, ${fired} promos triggered`,
  );
}

export const checkCompletedGames = onSchedule(
  { schedule: "0 0-2,11-23 * * *", timeZone: "America/New_York" },
  runCompletedGamesCheck,
);
