import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  SectionList,
  Text,
  TextInput,
  View,
} from "react-native";

import { TeamRow } from "@/components/team-row";
import { usePromoRules } from "@/hooks/use-promo-rules";
import { useTeams } from "@/hooks/use-teams";
import { CITY_TO_MARKET } from "@/lib/data/city-to-market";
import { LEAGUES, type LeagueId } from "@/lib/data/leagues";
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
  const [leagueFilter, setLeagueFilter] = useState<LeagueId | "all">("all");
  const [marketPickerOpen, setMarketPickerOpen] = useState(false);
  const teams = useTeams();
  const { rulesByTeam } = usePromoRules();
  const selectedTeamIds = useAppStore((s) => s.selectedTeamIds);
  const toggleTeam = useAppStore((s) => s.toggleTeam);
  const isPro = useAppStore((s) => s.isPro);
  const selectedMarket = useAppStore((s) => s.selectedMarket);
  const setSelectedMarket = useAppStore((s) => s.setSelectedMarket);

  const markets = useMemo(
    () =>
      [
        ...new Set(teams.map((t) => t.market).filter((m): m is string => !!m)),
      ].sort(),
    [teams],
  );

  const filteredTeams = useMemo(() => {
    const byMarket = selectedMarket
      ? teams.filter((t) => t.market === selectedMarket)
      : teams;
    const byLeague =
      leagueFilter === "all"
        ? byMarket
        : byMarket.filter((t) => t.league === leagueFilter);
    const q = query.trim().toLowerCase();
    if (!q) return byLeague;
    const market = marketForQuery(q);
    if (market) {
      return (
        leagueFilter === "all"
          ? teams
          : teams.filter((t) => t.league === leagueFilter)
      ).filter((t) => t.market === market);
    }
    return byLeague.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.alternateName?.toLowerCase().includes(q) ?? false) ||
        t.city.toLowerCase().includes(q) ||
        t.abbreviation.toLowerCase().includes(q),
    );
  }, [query, teams, leagueFilter, selectedMarket]);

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
          <Pressable
            onPress={() => setMarketPickerOpen(true)}
            className="flex-row items-center justify-between rounded-xl border border-border bg-card px-4 py-3"
          >
            <Text
              className={`text-base ${selectedMarket ? "text-white" : "text-muted"}`}
            >
              {selectedMarket ?? "All markets"}
            </Text>
            <Text className="text-xs text-muted">▼</Text>
          </Pressable>
          <Modal
            visible={marketPickerOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setMarketPickerOpen(false)}
          >
            <Pressable
              className="flex-1 justify-center bg-black/60 px-8"
              onPress={() => setMarketPickerOpen(false)}
            >
              <Pressable
                className="max-h-96 rounded-2xl border border-border bg-card"
                onPress={(e) => e.stopPropagation()}
              >
                <SectionList
                  sections={[
                    {
                      title: "",
                      data: [null, ...markets] as (string | null)[],
                    },
                  ]}
                  keyExtractor={(m) => m ?? "__all__"}
                  stickySectionHeadersEnabled={false}
                  renderItem={({ item: market }) => {
                    const active = market === selectedMarket;
                    return (
                      <Pressable
                        onPress={() => {
                          setSelectedMarket(market);
                          setMarketPickerOpen(false);
                        }}
                        className={`px-4 py-3 ${active ? "bg-primary/15" : ""}`}
                      >
                        <Text
                          className={`text-base ${
                            active ? "font-semibold text-primary" : "text-white"
                          }`}
                        >
                          {market ?? "All markets"}
                        </Text>
                      </Pressable>
                    );
                  }}
                />
              </Pressable>
            </Pressable>
          </Modal>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search teams or enter your city"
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
