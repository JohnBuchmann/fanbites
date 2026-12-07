"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cleanupTriggeredPromos = void 0;
exports.runTriggeredPromosCleanup = runTriggeredPromosCleanup;
const firebase_functions_1 = require("firebase-functions");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const firestore_1 = require("../firestore");
const RETENTION_DAYS = 5;
async function runTriggeredPromosCleanup() {
    const cutoffDate = new Date(Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const snap = await firestore_1.db
        .collection("triggeredPromos")
        .where("triggeredAt", "<", cutoffDate)
        .get();
    if (snap.empty)
        return;
    const batch = firestore_1.db.batch();
    for (const doc of snap.docs)
        batch.delete(doc.ref);
    await batch.commit();
    firebase_functions_1.logger.info(`Triggered promos cleanup: ${snap.size} docs older than ${RETENTION_DAYS} days deleted`);
}
// Daily, 4 AM ET — prunes expired triggeredPromos so the collection
// doesn't grow indefinitely.
exports.cleanupTriggeredPromos = (0, scheduler_1.onSchedule)({ schedule: "0 4 * * *", timeZone: "America/New_York" }, runTriggeredPromosCleanup);
