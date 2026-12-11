import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Keyboard,
  Pressable,
  SectionList,
  Text,
  TextInput,
  View,
} from "react-native";

import { SectionHeader } from "@/components/section-header";
import { TeamCard } from "@/components/team-card/team-card";
import { useDebounce } from "@/hooks/use-debounce";
import { usePromoRules } from "@/hooks/use-promo-rules";
import { useTeams } from "@/hooks/use-teams";
import { colors } from "@/lib/colors";
import { CITY_TO_MARKET } from "@/lib/data/city-to-market";
import { LEAGUES, type LeagueId } from "@/lib/data/leagues";
import { resolveLocalTeams } from "@/lib/resolve-local-teams";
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

// returns an array of objects with the full city name, the city name, and the market
// e.g. { full: "cherry hill, nj", city: "cherry hill", market: "New Jersey" }
const CITY_INDEX = Object.entries(CITY_TO_MARKET).map(([key, market]) => ({
  full: key.toLowerCase(),
  city: key.split(",")[0].trim().toLowerCase(),
  market,
}));

/** Resolve a typed location like "Cherry Hill, NJ" or "cherry hill" to a market. */
function marketForQuery(query: string): string | undefined {
  const norm = query
    .trim()
    .toLowerCase()
    .replace(/\s*,\s*/g, ", ");
  const exact = CITY_INDEX.find((e) => e.full === norm);
  if (exact) return exact.market;
  const noComma = norm.replace(/,\s*/g, " ");
  const spaceForm = CITY_INDEX.find(
    (e) => e.full.replace(", ", " ") === noComma,
  );
  if (spaceForm) return spaceForm.market;
  const cityOnly = CITY_INDEX.filter((e) => e.city === noComma);
  const markets = new Set(cityOnly.map((e) => e.market));
  if (markets.size === 1) return cityOnly[0].market;
  return undefined;
}

export function TeamPicker() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 3000);
  const [aiResult, setAiResult] = useState<{
    query: string;
    teamIds: string[];
  } | null>(null);
  const lookupCache = useRef(new Map<string, string[]>());
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const lookupRef = useRef<AbortController | null>(null);

  useEffect(() => () => lookupRef.current?.abort(), []);

  const changeQuery = (value: string) => {
    lookupRef.current?.abort();
    lookupRef.current = null;
    setLookingUp(false);
    setLookupError(null);
    setAiResult(null);
    setQuery(value);
  };
  const [leagueFilter, setLeagueFilter] = useState<LeagueId | "all">("all");
  const [lookupAttempt, setLookupAttempt] = useState(0);
  const teams = useTeams();
  const { rulesByTeam } = usePromoRules();
  const selectedTeamIds = useAppStore((s) => s.selectedTeamIds);
  const toggleTeam = useAppStore((s) => s.toggleTeam);
  const isPro = useAppStore((s) => s.isPro);
  const locationMarket = marketForQuery(query);
  const hasLocationResults =
    !!locationMarket ||
    (aiResult?.query === query && aiResult.teamIds.length > 0);

  const filteredTeams = useMemo(() => {
    const byLeague =
      leagueFilter === "all"
        ? teams
        : teams.filter((t) => t.league === leagueFilter);
    const q = query.trim().toLowerCase();
    if (!q) return byLeague;
    if (aiResult?.query === query) {
      const ids = new Set(aiResult.teamIds);
      return teams.filter(
        (team) =>
          ids.has(team.id) &&
          (leagueFilter === "all" || team.league === leagueFilter),
      );
    }
    const market = marketForQuery(q);
    if (market) {
      return byLeague.filter((t) => t.market === market);
    }
    return byLeague.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.alternateName?.toLowerCase().includes(q) ?? false) ||
        t.city.toLowerCase().includes(q) ||
        t.abbreviation.toLowerCase().includes(q),
    );
  }, [query, teams, leagueFilter, aiResult]);

  useEffect(() => {
    if (query.trim() && query === debouncedQuery && filteredTeams.length > 0) {
      Keyboard.dismiss();
    }
  }, [query, debouncedQuery, filteredTeams]);

  const canLookUp =
    teams.length > 0 &&
    query.trim().length >= 3 &&
    query.trim().length <= 120 &&
    /^[\p{L}\p{M} .,'’()-]+$/u.test(query.trim()) &&
    !marketForQuery(query) &&
    !teams.some((team) =>
      [team.name, team.alternateName, team.city, team.abbreviation].some(
        (value) => value?.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    );

  useEffect(() => {
    if (!canLookUp || query !== debouncedQuery) return;
    const controller = new AbortController();
    lookupRef.current = controller;
    let active = true;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const lookup = async () => {
      setLookingUp(true);
      setLookupError(null);
      const location = query.trim().replace(/\s+/g, " ");
      const key = JSON.stringify([
        location.toLowerCase(),
        teams.map((team) => team.id).sort(),
      ]);
      timeout = setTimeout(() => controller.abort(), 25_000);
      try {
        const teamIds =
          lookupCache.current.get(key) ??
          (await resolveLocalTeams(location, controller.signal));
        if (!active || lookupRef.current !== controller) return;
        if (teamIds.some((id) => !teams.some((team) => team.id === id))) {
          throw new Error(
            "Some local teams aren't available. Try again or search by team name.",
          );
        }
        if (lookupCache.current.size >= 100)
          lookupCache.current.delete(lookupCache.current.keys().next().value!);
        lookupCache.current.set(key, teamIds);
        setAiResult({ query, teamIds });
      } catch (error) {
        if (!active || lookupRef.current !== controller) return;
        setLookupError(
          controller.signal.aborted
            ? "Lookup timed out. Try again or search by team name."
            : error instanceof Error
              ? error.message
              : "Couldn't look up this location. Please try again.",
        );
      } finally {
        clearTimeout(timeout);
        if (active && lookupRef.current === controller) {
          lookupRef.current = null;
          setLookingUp(false);
        }
      }
    };
    void lookup();
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
      if (lookupRef.current === controller) lookupRef.current = null;
    };
  }, [canLookUp, query, debouncedQuery, teams, lookupAttempt]);

  const sections = useMemo<Section[]>(() => {
    return LEAGUES.map((league) => ({
      title: leagueFilter === "all" ? league.name : "",
      data: filteredTeams.filter((t) => t.league === league.id),
    })).filter((section) => section.data.length > 0);
  }, [filteredTeams, leagueFilter]);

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

  return (
    <SectionList
      style={{ flex: 1 }}
      sections={sections}
      keyExtractor={(t) => t.id}
      contentContainerClassName="gap-2 px-4 pb-4"
      stickySectionHeadersEnabled
      ListHeaderComponent={
        <View className="gap-2">
          <View className="flex-row gap-2 mt-4">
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
                      <MaterialCommunityIcons
                        name={LEAGUES.find((l) => l.id === id)!.icon}
                        size={16}
                        color={active ? colors["primary-foreground"] : colors.muted}
                      />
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

          <View className="mt-4 mb-2 flex-row items-center rounded-xl border border-border bg-card">
            <View className="h-12 w-12 items-center justify-center">
              <Ionicons name="search" size={24} color={colors.muted} />
            </View>
            <TextInput
              accessibilityLabel="Search teams or enter city and state"
              value={query}
              onChangeText={changeQuery}
              maxLength={120}
              placeholder="Search teams or enter city, state"
              placeholderTextColor={colors.muted}
              className="min-w-0 flex-1 py-3 pr-4 text-base text-white"
            />
            {query.length > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                onPress={() => changeQuery("")}
                className="h-12 w-12 items-center justify-center"
              >
                <Ionicons name="close" size={20} color={colors.muted} />
              </Pressable>
            )}
          </View>
          {hasLocationResults && (
            <View className="gap-2">
              {/* <Text className="text-base font-semibold text-white">
                Teams near {query.trim()}
              </Text> */}
              <View className="gap-2 rounded-xl border border-primary bg-primary/10 px-4 py-3">
                <Text className="text-sm font-semibold text-white">
                  Local teams, not guaranteed local offers
                </Text>
                <Text className="text-sm text-white">
                  These teams are suggested based on your location. Rewards may
                  be limited to specific areas or participating restaurants.
                  Check each offer’s terms and confirm with the restaurant
                  before visiting.
                </Text>
              </View>
            </View>
          )}
        </View>
      }
      ListEmptyComponent={
        <View className="gap-3 py-4">
          <Text className="text-sm text-muted">
            {lookingUp
              ? "Finding local teams with AI…"
              : hasLocationResults
                ? "No local teams for the selected league. Try another league."
                : aiResult
                  ? "Couldn't identify local teams. Add your state or province, or search by team name."
                  : canLookUp && !lookupError
                    ? "Checking your location…"
                    : "No teams found. Try another location or search by team name."}
          </Text>
          {lookupError && (
            <View className="gap-2">
              <Text accessibilityRole="alert" className="text-sm text-muted">
                {lookupError}
              </Text>
              <Pressable
                accessibilityRole="button"
                disabled={lookingUp}
                onPress={() => setLookupAttempt((attempt) => attempt + 1)}
                className="self-start rounded-xl border border-primary px-4 py-3"
              >
                <Text className="text-sm font-semibold text-primary">
                  Try again
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      }
      renderSectionHeader={({ section }) =>
        section.title ? (
          <View className="bg-background pb-1 pt-2">
            <SectionHeader title={section.title} />
          </View>
        ) : null
      }
      renderItem={({ item }) => (
        <View className="py-3">
          <TeamCard
            team={item}
            selected={selectedTeamIds.includes(item.id)}
            onToggle={() => handleToggle(item.id)}
            rule={rulesByTeam.get(item.id)}
          />
        </View>
      )}
      ItemSeparatorComponent={() => (
        <View className="border-b border-border" />
      )}
    />
  );
}
