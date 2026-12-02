"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
exports.getTeams = getTeams;
exports.getActiveRules = getActiveRules;
exports.saveTriggeredPromo = saveTriggeredPromo;
exports.getExpiringPromos = getExpiringPromos;
const firestore_1 = require("firebase-admin/firestore");
const app_1 = require("firebase-admin/app");
if ((0, app_1.getApps)().length === 0) {
    (0, app_1.initializeApp)();
}
exports.db = (0, firestore_1.getFirestore)();
async function getTeams() {
    const snap = await exports.db.collection('teams').get();
    return snap.docs.map((d) => d.data());
}
async function getActiveRules() {
    const snap = await exports.db.collection('promoRules').where('status', '==', 'active').get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
async function saveTriggeredPromo(triggeredPromo) {
    const ref = exports.db.collection('triggeredPromos').doc(triggeredPromo.id);
    return exports.db.runTransaction(async (transaction) => {
        const existing = await transaction.get(ref);
        if (existing.exists)
            return false;
        transaction.set(ref, triggeredPromo);
        return true;
    });
}
async function getExpiringPromos(withinMs) {
    const now = Date.now();
    const snap = await exports.db.collection('triggeredPromos')
        .where('claimBy', '>', new Date(now).toISOString())
        .where('claimBy', '<=', new Date(now + withinMs).toISOString())
        .get();
    return snap.docs.map((d) => ({ ...d.data(), id: d.id }));
}
