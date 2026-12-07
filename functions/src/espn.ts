// ESPN's public (unofficial) site API. Shared schema across NBA/NFL/MLB/NHL.
import type { LeagueId } from './types';

const LEAGUE_PATHS: Record<LeagueId, string> = {
  nba: 'basketball/nba',
  nfl: 'football/nfl',
  nhl: 'hockey/nhl',
};

function scoreboardUrl(league: LeagueId): string {
  return `https://site.api.espn.com/apis/site/v2/sports/${LEAGUE_PATHS[league]}/scoreboard`;
}

function summaryUrl(league: LeagueId): string {
  return `https://site.web.api.espn.com/apis/site/v2/sports/${LEAGUE_PATHS[league]}/summary`;
}

export interface EspnCompetitor {
  homeAway: 'home' | 'away';
  winner?: boolean;
  score?: string;
  team: { id: string; abbreviation?: string; displayName?: string };
}

export interface EspnEvent {
  id: string;
  name?: string;
  shortName?: string;
  date: string;
  season?: { type?: number; slug?: string };
  status: { type: { completed: boolean; state: string; description?: string } };
  competitions: [{
    competitors: EspnCompetitor[];
    status?: { type?: { completed?: boolean } };
    notes?: { type?: string; headline?: string }[];
  }];
}

export interface EspnScoreboard {
  events: EspnEvent[];
}

export interface EspnPlay {
  id?: string;
  text?: string;
  period?: { number?: number };
  scoringPlay?: boolean;
  scoreValue?: number;
  team?: { id?: string };
  type?: { id?: string; text?: string };
  /** Real-world ISO timestamp of the play. */
  wallclock?: string;
  /** NFL drive plays: yards gained/lost (e.g. FG distance). */
  statYardage?: number;
  /** NFL drive plays: play resulted in a turnover. */
  isTurnover?: boolean;
  /** NFL drive plays: spot of the ball; yardsToEndzone <= 20 = red zone. */
  start?: { down?: number; yardsToEndzone?: number; team?: { id?: string } };
}

/** NFL scoring plays appear in this flat list (not in `plays`). */
export interface EspnScoringPlay {
  text?: string;
  period?: { number?: number };
  team?: { id?: string };
  type?: { text?: string };
  scoringType?: { name?: string; abbreviation?: string };
}

export interface EspnDrive {
  id?: string;
  team?: { id?: string };
  isScore?: boolean;
  /** e.g. 'TD', 'FG', 'PUNT', 'DOWNS', 'INT', 'FUMBLE' */
  result?: string;
  displayResult?: string;
  plays?: EspnPlay[];
}

export interface EspnSummary {
  plays?: EspnPlay[];
  scoringPlays?: EspnScoringPlay[];
  drives?: { previous?: EspnDrive[]; current?: EspnDrive };
  boxscore?: {
    teams?: {
      team?: { id?: string };
      statistics?: { name?: string; displayValue?: string }[];
    }[];
  };
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'fanbites/1.0' } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** yyyymmdd in the given IANA timezone. */
export function espnDate(date: Date, timeZone = 'America/New_York'): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('year')}${get('month')}${get('day')}`;
}

export function fetchScoreboard(
  dateYyyymmdd: string,
  league: LeagueId,
): Promise<EspnScoreboard | null> {
  return fetchJson(`${scoreboardUrl(league)}?dates=${dateYyyymmdd}&limit=100`);
}

/** Real-world end time of a game: the latest play wallclock (NBA plays, NFL drive plays). */
export function gameEndedAt(summary: EspnSummary): Date | undefined {
  const plays = [
    ...(summary.plays ?? []),
    ...(summary.drives?.previous ?? []).flatMap((d) => d.plays ?? []),
  ];
  const times = plays
    .map((p) => Date.parse(p.wallclock ?? ''))
    .filter(Number.isFinite);
  return times.length ? new Date(Math.max(...times)) : undefined;
}

export function fetchSummary(
  eventId: string,
  league: LeagueId,
): Promise<EspnSummary | null> {
  return fetchJson(`${summaryUrl(league)}?event=${eventId}`);
}
