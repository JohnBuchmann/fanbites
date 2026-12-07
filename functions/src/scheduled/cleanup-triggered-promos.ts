import { logger } from "firebase-functions";
import { onSchedule } from "firebase-functions/v2/scheduler";

import { db } from "../firestore";

const RETENTION_DAYS = 5;

export async function runTriggeredPromosCleanup(): Promise<void> {
  const cutoffDate = new Date(
    Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();

  const snap = await db
    .collection("triggeredPromos")
    .where("triggeredAt", "<", cutoffDate)
    .get();
  if (snap.empty) return;

  const batch = db.batch();
  for (const doc of snap.docs) batch.delete(doc.ref);
  await batch.commit();

  logger.info(
    `Triggered promos cleanup: ${snap.size} docs older than ${RETENTION_DAYS} days deleted`,
  );
}

// Daily, 4 AM ET — prunes expired triggeredPromos so the collection
// doesn't grow indefinitely.
export const cleanupTriggeredPromos = onSchedule(
  { schedule: "0 4 * * *", timeZone: "America/New_York" },
  runTriggeredPromosCleanup,
);
