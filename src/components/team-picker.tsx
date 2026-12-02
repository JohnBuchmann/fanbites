import { useMemo, useState } from 'react';
import { FlatList, TextInput } from 'react-native';
import { router } from 'expo-router';

import { TeamRow } from '@/components/team-row';
import { usePromoRules } from '@/hooks/use-promo-rules';
import { useTeams } from '@/hooks/use-teams';
import { FREE_TEAM_LIMIT, useAppStore } from '@/store/app-store';

export function TeamPicker() {
  const [query, setQuery] = useState('');
  const teams = useTeams();
  const { rulesByTeam } = usePromoRules();
  const selectedTeamIds = useAppStore((s) => s.selectedTeamIds);
  const toggleTeam = useAppStore((s) => s.toggleTeam);
  const isPro = useAppStore((s) => s.isPro);

  const filteredTeams = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q) ||
        t.abbreviation.toLowerCase().includes(q),
    );
  }, [query, teams]);

  const handleToggle = (teamId: string) => {
    const alreadySelected = selectedTeamIds.includes(teamId);
    if (
      !alreadySelected &&
      !isPro &&
      selectedTeamIds.length >= FREE_TEAM_LIMIT
    ) {
      router.push('/paywall');
      return;
    }
    toggleTeam(teamId);
  };

  return (
    <FlatList
      style={{ flex: 1 }}
      data={filteredTeams}
      keyExtractor={(t) => t.id}
      contentContainerClassName="gap-2 px-4 pb-4"
      ListHeaderComponent={
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search teams"
          placeholderTextColor="#A1A1AA"
          className="mb-2 rounded-xl border border-border bg-card px-4 py-3 text-base text-white"
        />
      }
      renderItem={({ item }) => (
        <TeamRow
          team={item}
          selected={selectedTeamIds.includes(item.id)}
          onToggle={() => handleToggle(item.id)}
          rule={rulesByTeam.get(item.id)}
        />
      )}
    />
  );
}
