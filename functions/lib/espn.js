"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.espnDate = espnDate;
exports.fetchScoreboard = fetchScoreboard;
exports.fetchSummary = fetchSummary;
const LEAGUE_PATHS = {
    nba: 'basketball/nba',
    nfl: 'football/nfl',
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
function fetchSummary(eventId, league) {
    return fetchJson(`${summaryUrl(league)}?event=${eventId}`);
}
