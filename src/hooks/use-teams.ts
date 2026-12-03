import { useEffect, useState } from 'react';

import { getFirestoreModule } from '@/lib/firebase';
import type { Team } from '@/lib/types';

export function useTeams(): Team[] {
  const [teams, setTeams] = useState<Team[]>([]);

  useEffect(() => {
    const fs = getFirestoreModule();
    const db = fs.getFirestore();
    return fs.onSnapshot(fs.collection(db, 'teams'), (snap) => {
      setTeams(snap.docs.map((d) => d.data() as Team));
    });
  }, []);

  return teams;
}

export function useTeamById(id: string | undefined): Team | undefined {
  const [result, setResult] = useState<{ id: string; team?: Team }>();

  useEffect(() => {
    const fs = getFirestoreModule();
    if (!id) return;
    return fs.onSnapshot(fs.doc(fs.getFirestore(), 'teams', id), (snap) => {
      setResult({
        id,
        team: snap.exists() ? ({ id: snap.id, ...snap.data() } as Team) : undefined,
      });
    });
  }, [id]);

  return result && result.id === id ? result.team : undefined;
}
