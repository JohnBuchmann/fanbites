import { useEffect, useState } from 'react';

import { getFirestoreModule } from '@/lib/firebase';
import type { TriggeredPromo } from '@/lib/types';
import { MAX_TEAM_LIMIT } from '@/store/app-store';

export function useTriggeredPromos(selectedTeamIds: string[]): {
  active: TriggeredPromo[];
  history: TriggeredPromo[];
} {
  const [active, setActive] = useState<TriggeredPromo[]>([]);
  const [history, setHistory] = useState<TriggeredPromo[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const teamKey = selectedTeamIds.slice(0, MAX_TEAM_LIMIT).join(',');

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fs = getFirestoreModule();
    if (!teamKey) return;
    const db = fs.getFirestore();
    return fs.onSnapshot(
      fs.query(
        fs.collection(db, 'triggeredPromos'),
        fs.where('teamId', 'in', teamKey.split(',')),
        fs.where('claimBy', '>', new Date(now).toISOString()),
        fs.orderBy('claimBy', 'asc'),
      ),
      (snap) => setActive(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as TriggeredPromo)),
    );
  }, [teamKey, now]);

  useEffect(() => {
    const fs = getFirestoreModule();
    if (!teamKey) return;
    const db = fs.getFirestore();
    return fs.onSnapshot(
      fs.query(
        fs.collection(db, 'triggeredPromos'),
        fs.where('teamId', 'in', teamKey.split(',')),
        fs.orderBy('triggeredAt', 'desc'),
        fs.limit(10),
      ),
      (snap) => setHistory(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as TriggeredPromo)),
    );
  }, [teamKey]);

  return {
    active: active.filter((promo) =>
      selectedTeamIds.includes(promo.teamId) && Date.parse(promo.claimBy) > now,
    ),
    history: history
      .filter((promo) => selectedTeamIds.includes(promo.teamId))
      .sort((a, b) => b.triggeredAt.localeCompare(a.triggeredAt))
      .slice(0, 10),
  };
}

export function useTriggeredPromoById(id: string | undefined): TriggeredPromo | undefined {
  const [result, setResult] = useState<{ id: string; promo?: TriggeredPromo }>();

  useEffect(() => {
    const fs = getFirestoreModule();
    if (!id) return;
    return fs.onSnapshot(fs.doc(fs.getFirestore(), 'triggeredPromos', id), (snap) => {
      setResult({
        id,
        promo: snap.exists() ? ({ ...snap.data(), id: snap.id } as TriggeredPromo) : undefined,
      });
    });
  }, [id]);

  return result && result.id === id ? result.promo : undefined;
}
