import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

import { computeClaimBy, marketTimeZone } from "../time";
import type { TriggeredPromo } from "../types";
import { PROMO_RULE_CATALOG, TEAM_SEED } from "./seed-data/seed-data";

function argValue(args: string[], name: string): string | undefined {
  const index = args.indexOf(name);
  const value = index >= 0 ? args[index + 1] : undefined;
  return value && !value.startsWith("--") ? value : undefined;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const projectId = argValue(args, "--project");
  const teamId = argValue(args, "--team");

  if (!projectId || !teamId) {
    throw new Error(
      "Usage: npm run test:trigger -- --project PROJECT_ID --team TEAM_ID [--rule RULE_ID]",
    );
  }

  const team = TEAM_SEED.find((item) => item.id === teamId);
  const ruleId = argValue(args, "--rule");
  const rule = PROMO_RULE_CATALOG.find(
    (item) => item.teamId === teamId && (!ruleId || item.id === ruleId),
  );

  if (!team) throw new Error(`Unknown test team: ${teamId}`);
  if (!rule) throw new Error(`No catalog promo rule for team: ${teamId}`);

  const triggeredAt = new Date();
  const triggeredPromo: TriggeredPromo = {
    id: `test_${rule.id}_${Date.now()}`,
    ruleId: rule.id,
    teamId: team.id,
    gameInfo: `Test trigger — ${rule.triggerDescription}`,
    triggeredAt: triggeredAt.toISOString(),
    claimBy: computeClaimBy(
      triggeredAt,
      rule.claim,
      undefined,
      marketTimeZone(rule.market?.regions),
    ).toISOString(),
  };

  const db = getFirestore(initializeApp({ projectId }));
  await db
    .collection("triggeredPromos")
    .doc(triggeredPromo.id)
    .set(triggeredPromo);

  console.log(`Created ${triggeredPromo.id}`);
  console.log(`Team: ${team.city} ${team.name}`);
  console.log(`Reward: ${rule.reward}`);
  console.log(`Claim by: ${triggeredPromo.claimBy}`);
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : "Test trigger failed.",
  );
  process.exitCode = 1;
});
