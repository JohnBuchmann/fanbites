import { getMessaging } from "firebase-admin/messaging";
import { logger } from "firebase-functions";
import { onSchedule } from "firebase-functions/v2/scheduler";

import { db, getExpiringPromos } from "../firestore";
import type { PromoRule, Team } from "../types";

const THREE_HOURS_MS = 3 * 3_600_000;

export async function runMorningReminder(): Promise<void> {
  const expiring = await getExpiringPromos(THREE_HOURS_MS);
  let sent = 0;
  for (const triggeredPromo of expiring) {
    const [ruleSnap, teamSnap] = await Promise.all([
      db.collection("promoRules").doc(triggeredPromo.ruleId).get(),
      db.collection("teams").doc(triggeredPromo.teamId).get(),
    ]);
    if (!ruleSnap.exists || !teamSnap.exists) continue;
    const rule = ruleSnap.data() as PromoRule;
    const team = teamSnap.data() as Team;
    try {
      await getMessaging().send({
        topic: `remind_${team.id}`,
        notification: {
          title: "Reminder: claim your reward",
          body: `${rule.reward} at ${rule.restaurant} — ${rule.claimDeadline}`,
        },
        android: {
          priority: "high",
          notification: {
            channelId: "default",
          },
        },
        data: { promoId: triggeredPromo.id, teamId: team.id },
      });
      sent += 1;
    } catch (err) {
      logger.error("Reminder FCM failed", { promoId: triggeredPromo.id, err });
    }
  }
  logger.info(
    `morningReminder: ${sent} reminders sent for ${expiring.length} expiring promos`,
  );
}

// 8:30 AM Eastern — before morning claim cutoffs (e.g., Chick-fil-A 10:30 AM).
export const morningReminder = onSchedule(
  { schedule: "30 8 * * *", timeZone: "America/New_York" },
  runMorningReminder,
);
