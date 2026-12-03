"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
const time_1 = require("../time");
const seed_data_1 = require("./seed-data/seed-data");
function argValue(args, name) {
    const index = args.indexOf(name);
    const value = index >= 0 ? args[index + 1] : undefined;
    return value && !value.startsWith("--") ? value : undefined;
}
async function main() {
    const args = process.argv.slice(2);
    const projectId = argValue(args, "--project");
    const teamId = argValue(args, "--team");
    if (!projectId || !teamId) {
        throw new Error("Usage: npm run test:trigger -- --project PROJECT_ID --team TEAM_ID [--rule RULE_ID]");
    }
    const team = seed_data_1.TEAM_SEED.find((item) => item.id === teamId);
    const ruleId = argValue(args, "--rule");
    const rule = seed_data_1.PROMO_RULE_CATALOG.find((item) => item.teamId === teamId && (!ruleId || item.id === ruleId));
    if (!team)
        throw new Error(`Unknown test team: ${teamId}`);
    if (!rule)
        throw new Error(`No catalog promo rule for team: ${teamId}`);
    const triggeredAt = new Date();
    const triggeredPromo = {
        id: `test_${rule.id}_${Date.now()}`,
        ruleId: rule.id,
        teamId: team.id,
        gameInfo: `Test trigger — ${rule.triggerDescription}`,
        triggeredAt: triggeredAt.toISOString(),
        claimBy: (0, time_1.computeClaimBy)(triggeredAt, rule.claim, undefined, (0, time_1.marketTimeZone)(rule.market?.regions)).toISOString(),
    };
    const db = (0, firestore_1.getFirestore)((0, app_1.initializeApp)({ projectId }));
    await db
        .collection("triggeredPromos")
        .doc(triggeredPromo.id)
        .set(triggeredPromo);
    console.log(`Created ${triggeredPromo.id}`);
    console.log(`Team: ${team.city} ${team.name}`);
    console.log(`Reward: ${rule.reward}`);
    console.log(`Claim by: ${triggeredPromo.claimBy}`);
}
main().catch((error) => {
    console.error(error instanceof Error ? error.message : "Test trigger failed.");
    process.exitCode = 1;
});
