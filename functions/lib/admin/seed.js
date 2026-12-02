"use strict";
// file currently not being used
Object.defineProperty(exports, "__esModule", { value: true });
exports.approveSuggestion = exports.seedData = void 0;
const params_1 = require("firebase-functions/params");
const https_1 = require("firebase-functions/v2/https");
const firestore_1 = require("../firestore");
const seed_data_1 = require("./seed-data/seed-data");
const ADMIN_KEY = (0, params_1.defineSecret)("ADMIN_KEY");
function requireAdmin(key) {
    if (!key || key !== ADMIN_KEY.value()) {
        throw new https_1.HttpsError("permission-denied", "Invalid admin key.");
    }
}
/** One-time (idempotent) seed: writes teams + promo rules. Call: { key } */
exports.seedData = (0, https_1.onCall)({ secrets: [ADMIN_KEY] }, async (request) => {
    requireAdmin(request.data?.key);
    const batch = firestore_1.db.batch();
    for (const team of seed_data_1.TEAM_SEED) {
        batch.set(firestore_1.db.collection("teams").doc(team.id), team);
    }
    for (const rule of seed_data_1.PROMO_RULE_CATALOG) {
        batch.set(firestore_1.db.collection("promoRules").doc(rule.id), {
            ...rule,
            status: rule.status,
            seasonTypes: rule.seasonTypes,
        });
    }
    await batch.commit();
    return { teams: seed_data_1.TEAM_SEED.length, rules: seed_data_1.PROMO_RULE_CATALOG.length };
});
/** Approve a pending promo suggestion → copies it into promoRules. Call: { key, suggestionId } */
exports.approveSuggestion = (0, https_1.onCall)({ secrets: [ADMIN_KEY] }, async (request) => {
    requireAdmin(request.data?.key);
    const id = String(request.data?.suggestionId ?? "");
    const ref = firestore_1.db.collection("promoSuggestions").doc(id);
    const snap = await ref.get();
    if (!snap.exists)
        throw new https_1.HttpsError("not-found", `No suggestion ${id}`);
    const suggestion = snap.data();
    if (suggestion.status !== "pending") {
        throw new https_1.HttpsError("failed-precondition", `Suggestion ${id} is ${suggestion.status}`);
    }
    const ruleId = `rule_${suggestion.teamId.replace(/^[a-z]+_/, "")}_${suggestion.suggestedRule.restaurant.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
    if (suggestion.changeType === "removed") {
        const existing = await firestore_1.db
            .collection("promoRules")
            .where("teamId", "==", suggestion.teamId)
            .get();
        const batch = firestore_1.db.batch();
        existing.docs.forEach((d) => batch.update(d.ref, { status: "offseason" }));
        await batch.commit();
    }
    else {
        await firestore_1.db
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
});
