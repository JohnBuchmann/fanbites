import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

export type LeagueId = "nba" | "nfl" | "nhl";

export interface League {
  id: LeagueId;
  name: string;
  abbreviation: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}

export const LEAGUES: League[] = [
  { id: "nba", name: "NBA", abbreviation: "NBA", icon: "basketball" },
  { id: "nfl", name: "NFL", abbreviation: "NFL", icon: "football" },
  { id: "nhl", name: "NHL", abbreviation: "NHL", icon: "hockey-sticks" },
];

export function getLeague(id: LeagueId): League | undefined {
  return LEAGUES.find((league) => league.id === id);
}
