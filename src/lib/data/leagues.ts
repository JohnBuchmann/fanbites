export type LeagueId = "nba" | "nfl" | "nhl";

export interface League {
  id: LeagueId;
  name: string;
  abbreviation: string;
  icon: string;
}

export const LEAGUES: League[] = [
  { id: "nba", name: "NBA", abbreviation: "NBA", icon: "🏀" },
  { id: "nfl", name: "NFL", abbreviation: "NFL", icon: "🏈" },
  { id: "nhl", name: "NHL", abbreviation: "NHL", icon: "🏒" },
];

export function getLeague(id: LeagueId): League | undefined {
  return LEAGUES.find((league) => league.id === id);
}
