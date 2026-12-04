"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.espnDate = espnDate;
exports.fetchScoreboard = fetchScoreboard;
exports.gameEndedAt = gameEndedAt;
exports.fetchSummary = fetchSummary;
const LEAGUE_PATHS = {
    nba: 'basketball/nba',
    nfl: 'football/nfl',
    nhl: 'hockey/nhl',
};
function scoreboardUrl(league) {
    return `https://site.api.espn.com/apis/site/v2/sports/${LEAGUE_PATHS[league]}/scoreboard`;
}
function summaryUrl(league) {
    return `https://site.web.api.espn.com/apis/site/v2/sports/${LEAGUE_PATHS[league]}/summary`;
}
async function fetchJson(url) {
    try {
        const res = await fetch(url, { headers: { 'User-Agent': 'fanbites/1.0' } });
        if (!res.ok)
            return null;
        return (await res.json());
    }
    catch {
        return null;
    }
}
/** yyyymmdd in the given IANA timezone. */
function espnDate(date, timeZone = 'America/New_York') {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(date);
    const get = (t) => parts.find((p) => p.type === t)?.value ?? '';
    return `${get('year')}${get('month')}${get('day')}`;
}
function fetchScoreboard(dateYyyymmdd, league) {
    return fetchJson(`${scoreboardUrl(league)}?dates=${dateYyyymmdd}&limit=100`);
}
/** Real-world end time of a game: the latest play wallclock (NBA plays, NFL drive plays). */
function gameEndedAt(summary) {
    const plays = [
        ...(summary.plays ?? []),
        ...(summary.drives?.previous ?? []).flatMap((d) => d.plays ?? []),
    ];
    const times = plays
        .map((p) => Date.parse(p.wallclock ?? ''))
        .filter(Number.isFinite);
    return times.length ? new Date(Math.max(...times)) : undefined;
}
function fetchSummary(eventId, league) {
    return fetchJson(`${summaryUrl(league)}?event=${eventId}`);
}
