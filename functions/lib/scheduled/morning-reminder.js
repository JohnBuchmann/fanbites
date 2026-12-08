"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.morningReminder = void 0;
exports.runMorningReminder = runMorningReminder;
const messaging_1 = require("firebase-admin/messaging");
const firebase_functions_1 = require("firebase-functions");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const firestore_1 = require("../firestore");
const THREE_HOURS_MS = 3 * 3600000;
async function runMorningReminder() {
    const expiring = await (0, firestore_1.getExpiringPromos)(THREE_HOURS_MS);
    let sent = 0;
    for (const triggeredPromo of expiring) {
        const [ruleSnap, teamSnap] = await Promise.all([
            firestore_1.db.collection("promoRules").doc(triggeredPromo.ruleId).get(),
            firestore_1.db.collection("teams").doc(triggeredPromo.teamId).get(),
        ]);
        if (!ruleSnap.exists || !teamSnap.exists)
            continue;
        const rule = ruleSnap.data();
        const team = teamSnap.data();
        try {
            await (0, messaging_1.getMessaging)().send({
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
        }
        catch (err) {
            firebase_functions_1.logger.error("Reminder FCM failed", { promoId: triggeredPromo.id, err });
        }
    }
    firebase_functions_1.logger.info(`morningReminder: ${sent} reminders sent for ${expiring.length} expiring promos`);
}
// 8:30 AM Eastern — before morning claim cutoffs (e.g., Chick-fil-A 10:30 AM).
exports.morningReminder = (0, scheduler_1.onSchedule)({ schedule: "30 8 * * *", timeZone: "America/New_York" }, runMorningReminder);
