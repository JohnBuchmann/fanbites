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
