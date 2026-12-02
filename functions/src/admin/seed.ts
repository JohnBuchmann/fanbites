// file currently not being used

import { defineSecret } from "firebase-functions/params";
import { HttpsError, onCall } from "firebase-functions/v2/https";

import { db } from "../firestore";
import type { PromoSuggestion } from "../types";
import { PROMO_RULE_CATALOG, TEAM_SEED } from "./seed-data/seed-data";

const ADMIN_KEY = defineSecret("ADMIN_KEY");

function requireAdmin(key: unknown) {
  if (!key || key !== ADMIN_KEY.value()) {
    throw new HttpsError("permission-denied", "Invalid admin key.");
  }
}

/** One-time (idempotent) seed: writes teams + promo rules. Call: { key } */
export const seedData = onCall({ secrets: [ADMIN_KEY] }, async (request) => {
  requireAdmin(request.data?.key);
  const batch = db.batch();
  for (const team of TEAM_SEED) {
    batch.set(db.collection("teams").doc(team.id), team);
  }
  for (const rule of PROMO_RULE_CATALOG) {
    batch.set(db.collection("promoRules").doc(rule.id), {
      ...rule,
      status: rule.status,
      seasonTypes: rule.seasonTypes,
    });
  }
  await batch.commit();
  return { teams: TEAM_SEED.length, rules: PROMO_RULE_CATALOG.length };
});

/** Approve a pending promo suggestion → copies it into promoRules. Call: { key, suggestionId } */
export const approveSuggestion = onCall(
  { secrets: [ADMIN_KEY] },
  async (request) => {
    requireAdmin(request.data?.key);
    const id = String(request.data?.suggestionId ?? "");
    const ref = db.collection("promoSuggestions").doc(id);
    const snap = await ref.get();
    if (!snap.exists) throw new HttpsError("not-found", `No suggestion ${id}`);
    const suggestion = snap.data() as PromoSuggestion;
    if (suggestion.status !== "pending") {
      throw new HttpsError(
        "failed-precondition",
        `Suggestion ${id} is ${suggestion.status}`,
      );
    }
    const ruleId = `rule_${suggestion.teamId.replace(/^[a-z]+_/, "")}_${suggestion.suggestedRule.restaurant.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
    if (suggestion.changeType === "removed") {
      const existing = await db
        .collection("promoRules")
        .where("teamId", "==", suggestion.teamId)
        .get();
      const batch = db.batch();
      existing.docs.forEach((d) =>
        batch.update(d.ref, { status: "offseason" }),
      );
      await batch.commit();
    } else {
      await db
        .collection("promoRules")
        .doc(ruleId)
        .set({
          id: ruleId,
          status: "active",
          ...suggestion.suggestedRule,
        });
    }
    await ref.update({ status: "approved" });
    return { approved: id, ruleId };
  },
);
