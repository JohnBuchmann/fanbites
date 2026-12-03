import { useEffect, useMemo, useState } from 'react';

import { getFirestoreModule } from '@/lib/firebase';
import type { PromoRule } from '@/lib/types';

/**
 * Hook to fetch promo rules from Firestore.
 * Returns maps for quick lookups by ID and team ID.
 */

interface PromoMaps {
  rules: PromoRule[];
  rulesById: Map<string, PromoRule>;
  rulesByTeam: Map<string, PromoRule>;
}

export function usePromoRules(): PromoMaps {
  const [rules, setRules] = useState<PromoRule[] | null>(null);

  useEffect(() => {
    const fs = getFirestoreModule();
    const db = fs.getFirestore();
    return fs.onSnapshot(
      fs.query(fs.collection(db, 'promoRules'), fs.where('status', '==', 'active')),
      (snap) => {
        setRules(
          snap.docs.map((d) => ({ id: d.id, ...d.data() }) as PromoRule),
        );
      },
    );
  }, []);

  return useMemo(() => {
    const list = rules ?? [];
    return {
      rules: list,
      rulesById: new Map(list.map((r) => [r.id, r])),
      rulesByTeam: new Map(list.map((r) => [r.teamId, r])),
    };
  }, [rules]);
}

export function usePromoRuleById(id: string | undefined): PromoRule | undefined {
  const [result, setResult] = useState<{ id: string; rule?: PromoRule }>();

  useEffect(() => {
    const fs = getFirestoreModule();
    if (!id) return;
    return fs.onSnapshot(fs.doc(fs.getFirestore(), 'promoRules', id), (snap) => {
      setResult({
        id,
        rule: snap.exists() ? ({ id: snap.id, ...snap.data() } as PromoRule) : undefined,
      });
    });
  }, [id]);

  return result && result.id === id ? result.rule : undefined;
}
