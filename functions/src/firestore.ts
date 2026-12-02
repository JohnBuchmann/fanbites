import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps } from 'firebase-admin/app';

import type { TriggeredPromo, PromoRule, Team } from './types';

if (getApps().length === 0) {
  initializeApp();
}

export const db = getFirestore();

export async function getTeams(): Promise<Team[]> {
  const snap = await db.collection('teams').get();
  return snap.docs.map((d) => d.data() as Team);
}

export async function getActiveRules(): Promise<PromoRule[]> {
  const snap = await db.collection('promoRules').where('status', '==', 'active').get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as PromoRule);
}

export async function saveTriggeredPromo(triggeredPromo: TriggeredPromo): Promise<boolean> {
  const ref = db.collection('triggeredPromos').doc(triggeredPromo.id);
  return db.runTransaction(async (transaction) => {
    const existing = await transaction.get(ref);
    if (existing.exists) return false;
    transaction.set(ref, triggeredPromo);
    return true;
  });
}

export async function getExpiringPromos(withinMs: number): Promise<TriggeredPromo[]> {
  const now = Date.now();
  const snap = await db.collection('triggeredPromos')
    .where('claimBy', '>', new Date(now).toISOString())
    .where('claimBy', '<=', new Date(now + withinMs).toISOString())
    .get();
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as TriggeredPromo);
}
