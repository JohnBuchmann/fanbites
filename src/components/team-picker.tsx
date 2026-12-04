import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  SectionList,
  Text,
  TextInput,
  View,
} from "react-native";

import { TeamRow } from "@/components/team-row";
import { usePromoRules } from "@/hooks/use-promo-rules";
import { useTeams } from "@/hooks/use-teams";
import { LEAGUES, type LeagueId } from "@/lib/data/leagues";
import { REGION_NAMES, regionForPostal } from "@/lib/data/regions";
import type { Team } from "@/lib/types";
import {
  FREE_TEAM_LIMIT,
  MAX_TEAM_LIMIT,
  useAppStore,
} from "@/store/app-store";

interface Section {
  title: string;
  data: Team[];
}

export function TeamPicker() {
  const [query, setQuery] = useState("");
  const [leagueFilter, setLeagueFilter] = useState<LeagueId | "all">("all");
  const teams = useTeams();
  const { rules, rulesByTeam } = usePromoRules();
  const selectedTeamIds = useAppStore((s) => s.selectedTeamIds);
  const toggleTeam = useAppStore((s) => s.toggleTeam);
  const isPro = useAppStore((s) => s.isPro);
  const zipCode = useAppStore((s) => s.zipCode);
  const setZipCode = useAppStore((s) => s.setZipCode);

  const region = regionForPostal(zipCode);

  const localTeamIds = useMemo(() => {
    if (!region) return null;
    const ids = new Set<string>();
    for (const rule of rules) {
      if (rule.market?.regions?.includes(region)) ids.add(rule.teamId);
    }
    return ids;
  }, [region, rules]);

  const filteredTeams = useMemo(() => {
    const byLeague =
      leagueFilter === "all"
        ? teams
        : teams.filter((t) => t.league === leagueFilter);
    const q = query.trim().toLowerCase();
    if (!q) return byLeague;
    return byLeague.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.alternateName?.toLowerCase().includes(q) ?? false) ||
        t.city.toLowerCase().includes(q) ||
        t.abbreviation.toLowerCase().includes(q),
    );
  }, [query, teams, leagueFilter]);

  const sections = useMemo<Section[]>(() => {
    const near = localTeamIds
      ? filteredTeams.filter((t) => localTeamIds.has(t.id))
      : [];
    const rest = localTeamIds
      ? filteredTeams.filter((t) => !localTeamIds.has(t.id))
      : filteredTeams;
    const leagueSections = LEAGUES.map((league) => ({
      title: leagueFilter === "all" ? league.name : "",
      data: rest.filter((t) => t.league === league.id),
    })).filter((section) => section.data.length > 0);
    if (near.length === 0) return leagueSections;
    return [
      {
        title: `Teams near you — ${REGION_NAMES[region!] ?? region}`,
        data: near,
      },
      ...leagueSections,
    ];
  }, [localTeamIds, filteredTeams, region, leagueFilter]);

  const handleToggle = (teamId: string) => {
    const alreadySelected = selectedTeamIds.includes(teamId);
    if (alreadySelected) {
      toggleTeam(teamId);
      return;
    }
    if (selectedTeamIds.length >= MAX_TEAM_LIMIT) {
      Alert.alert(
        "Team limit reached",
        `You can follow up to ${MAX_TEAM_LIMIT} teams. Remove a team to add another.`,
      );
      return;
    }
    if (!isPro && selectedTeamIds.length >= FREE_TEAM_LIMIT) {
      router.push("/paywall");
      return;
    }
    toggleTeam(teamId);
  };

  const noLocalMatches =
    region !== null && localTeamIds !== null && localTeamIds.size === 0;

  return (
    <SectionList
      style={{ flex: 1 }}
      sections={sections}
      keyExtractor={(t) => t.id}
      contentContainerClassName="gap-2 px-4 pb-4"
      stickySectionHeadersEnabled
      ListHeaderComponent={
        <View className="gap-2">
          <View className="mb-1 flex-row gap-2">
            {(["all", ...LEAGUES.map((l) => l.id)] as const).map((id) => {
              const active = leagueFilter === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => setLeagueFilter(id)}
                  className={`rounded-full border px-4 py-1.5 ${
                    active
                      ? "border-primary bg-primary"
                      : "border-border bg-card"
                  }`}
                >
                  <View className="flex-row items-center gap-1.5">
                    {id !== "all" && (
                      <Text className="text-md">
                        {LEAGUES.find((l) => l.id === id)?.icon}
                      </Text>
                    )}
                    <Text
                      className={`text-sm font-semibold ${
                        active ? "text-primary-foreground" : "text-muted"
                      }`}
                    >
                      {id === "all" ? "All" : id.toUpperCase()}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
          <TextInput
            value={zipCode}
            onChangeText={setZipCode}
            placeholder="ZIP/Postal code -- find teams near you"
            placeholderTextColor="#A1A1AA"
            autoCapitalize="characters"
            autoCorrect={false}
            className="rounded-xl border border-border bg-card px-4 py-3 text-base text-white"
          />
          {noLocalMatches ? (
            <Text className="px-1 text-xs text-muted">
              No promos found near you — browse all teams below.
            </Text>
          ) : null}
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search teams"
            placeholderTextColor="#A1A1AA"
            className="mb-2 rounded-xl border border-border bg-card px-4 py-3 text-base text-white"
          />
        </View>
      }
      renderSectionHeader={({ section }) =>
        section.title ? (
          <View className="bg-background pb-1 pt-2">
            <Text className="text-xs font-bold uppercase tracking-widest text-muted">
              {section.title}
            </Text>
          </View>
        ) : null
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
