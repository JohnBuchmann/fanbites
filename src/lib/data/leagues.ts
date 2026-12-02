export type LeagueId = "nba" | "nfl";

export interface League {
  id: LeagueId;
  name: string;
  abbreviation: string;
  icon: string;
}

export const LEAGUES: League[] = [
  { id: "nba", name: "NBA", abbreviation: "NBA", icon: "🏀" },
  { id: "nfl", name: "NFL", abbreviation: "NFL", icon: "🏈" },
];

export function getLeague(id: LeagueId): League | undefined {
  return LEAGUES.find((league) => league.id === id);
}
