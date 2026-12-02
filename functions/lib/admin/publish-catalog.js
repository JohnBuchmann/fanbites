"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Local CLI script for validating and publishing TEAM_SEED and PROMO_RULE_CATALOG
 * from seed-data.ts to Firestore. It is not a deployed Cloud Function.
 * Run from functions/: npm run catalog:publish -- --project PROJECT_ID
 * Defaults to preview only; add --apply to write using Application Default Credentials.
 * Matching team/rule documents are replaced; unlisted documents and triggered promos
 * are untouched. Rerun after editing the catalog to publish updates.
 */
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
const seed_data_1 = require("./seed-data/seed-data");
const TRIGGER_TYPES_BY_LEAGUE = {
    nba: new Set([
        "win",
        "score_threshold",
        "opponent_score_under",
        "consecutive_missed_ft",
        "three_pointers",
        "scoring_run",
        "quarter_made_ft",
        "team_dunks",
    ]),
    nfl: new Set([
        "win",
        "score_threshold",
        "opponent_score_under",
        "scoring_run",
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
    ]),
};
async function main() {
    const args = process.argv.slice(2);
    const projectIndex = args.indexOf("--project");
    const projectId = projectIndex >= 0 ? args[projectIndex + 1] : undefined;
    if (!projectId || projectId.startsWith("--")) {
        throw new Error("Usage: npm run catalog:publish -- --project PROJECT_ID [--apply]");
    }
    const teamById = new Map(seed_data_1.TEAM_SEED.map((team) => [team.id, team]));
    const ruleIds = new Set();
    const activeTeams = new Set();
    const triggerTypes = new Set(Object.values(TRIGGER_TYPES_BY_LEAGUE).flatMap((set) => [...set]));
    for (const rule of seed_data_1.PROMO_RULE_CATALOG) {
        const team = teamById.get(rule.teamId);
        if (!rule.id || rule.id.includes("/") || ruleIds.has(rule.id) || !team) {
            throw new Error(`Invalid or duplicate rule ID/team: ${rule.id}`);
        }
        ruleIds.add(rule.id);
        if (!triggerTypes.has(rule.triggerType) ||
            !TRIGGER_TYPES_BY_LEAGUE[team.league].has(rule.triggerType) ||
            !["home", "away", "any"].includes(rule.venue) ||
            !["active", "offseason"].includes(rule.status) ||
            !rule.seasonTypes.length ||
            !rule.restaurant.trim() ||
            !rule.reward.trim() ||
            !rule.triggerDescription.trim() ||
            !rule.claimDeadline.trim() ||
            typeof rule.claim.nextDay !== "boolean") {
            throw new Error(`Incomplete or unsupported rule: ${rule.id}`);
        }
        if (rule.triggerType !== "win" &&
            (!Number.isFinite(rule.triggerValue) || rule.triggerValue <= 0)) {
            throw new Error(`Missing positive triggerValue: ${rule.id}`);
        }
        if ((rule.claim.hour !== undefined &&
            (!Number.isInteger(rule.claim.hour) ||
                rule.claim.hour < 0 ||
                rule.claim.hour > 23)) ||
            (rule.claim.minute !== undefined &&
                (!Number.isInteger(rule.claim.minute) ||
                    rule.claim.minute < 0 ||
                    rule.claim.minute > 59))) {
            throw new Error(`Invalid claim cutoff: ${rule.id}`);
        }
        if (rule.status === "active") {
            activeTeams.add(rule.teamId);
            const source = rule.sourceUrl ? new URL(rule.sourceUrl) : undefined;
            if (!source ||
                !["https:", "http:"].includes(source.protocol) ||
                !rule.season?.trim() ||
                !rule.lastVerifiedAt ||
                !/^\d{4}-\d{2}-\d{2}$/.test(rule.lastVerifiedAt) ||
                !Number.isFinite(Date.parse(rule.lastVerifiedAt))) {
                throw new Error(`Active rule needs sourceUrl, season, and lastVerifiedAt (YYYY-MM-DD): ${rule.id}`);
            }
        }
    }
    console.log(`Project: ${projectId}`);
    console.table(seed_data_1.PROMO_RULE_CATALOG.map(({ id, status, reward }) => ({
        id,
        status,
        reward,
    })));
    console.log(`${seed_data_1.TEAM_SEED.length} teams, ${seed_data_1.PROMO_RULE_CATALOG.length} rules; ${activeTeams.size} active.`);
    if (!args.includes("--apply")) {
        console.log("Preview only. Add --apply to publish. Existing matching documents will be replaced; unlisted documents are untouched.");
        return;
    }
    if (seed_data_1.TEAM_SEED.length + seed_data_1.PROMO_RULE_CATALOG.length > 500)
        throw new Error("Catalog exceeds the single-batch limit.");
    const db = (0, firestore_1.getFirestore)((0, app_1.initializeApp)({ projectId }));
    const batch = db.batch();
    for (const team of seed_data_1.TEAM_SEED)
        batch.set(db.collection("teams").doc(team.id), team);
    for (const rule of seed_data_1.PROMO_RULE_CATALOG)
        batch.set(db.collection("promoRules").doc(rule.id), rule);
    await batch.commit();
    console.log("Catalog published. No triggered promos were modified.");
}
main().catch((error) => {
    console.error(error instanceof Error ? error.message : "Catalog publish failed.");
    process.exitCode = 1;
});
