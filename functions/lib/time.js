"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.zonedToUtc = zonedToUtc;
exports.marketTimeZone = marketTimeZone;
exports.computeClaimBy = computeClaimBy;
const TZ = 'America/New_York';
function partsInTz(date, timeZone) {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).formatToParts(date);
    const get = (t) => Number(parts.find((p) => p.type === t)?.value ?? 0);
    return { year: get('year'), month: get('month'), day: get('day'), hour: get('hour'), minute: get('minute'), weekday: new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' }).format(date) };
}
/** Convert a wall-clock time in `tz` to a UTC instant (single-offset correction). */
function zonedToUtc(y, mo, d, h, mi, timeZone = TZ) {
    const guess = Date.UTC(y, mo - 1, d, h, mi);
    const local = partsInTz(new Date(guess), timeZone);
    const produced = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute);
    return new Date(guess - (produced - guess));
}
/** Dominant IANA timezone for each US state/territory and Canadian province. */
const REGION_TIME_ZONE = {
    // Eastern
    CT: 'America/New_York', DC: 'America/New_York', DE: 'America/New_York',
    FL: 'America/New_York', GA: 'America/New_York', IN: 'America/New_York',
    KY: 'America/New_York', MA: 'America/New_York', MD: 'America/New_York',
    ME: 'America/New_York', MI: 'America/New_York', NC: 'America/New_York',
    NH: 'America/New_York', NJ: 'America/New_York', NY: 'America/New_York',
    OH: 'America/New_York', PA: 'America/New_York', PR: 'America/Puerto_Rico',
    RI: 'America/New_York', SC: 'America/New_York', VA: 'America/New_York',
    VT: 'America/New_York', WV: 'America/New_York',
    // Central
    AL: 'America/Chicago', AR: 'America/Chicago', IA: 'America/Chicago',
    IL: 'America/Chicago', KS: 'America/Chicago', LA: 'America/Chicago',
    MN: 'America/Chicago', MO: 'America/Chicago', MS: 'America/Chicago',
    ND: 'America/Chicago', NE: 'America/Chicago', OK: 'America/Chicago',
    SD: 'America/Chicago', TN: 'America/Chicago', TX: 'America/Chicago',
    WI: 'America/Chicago',
    // Mountain (AZ does not observe DST)
    AZ: 'America/Phoenix', CO: 'America/Denver', ID: 'America/Denver',
    MT: 'America/Denver', NM: 'America/Denver', UT: 'America/Denver',
    WY: 'America/Denver',
    // Pacific
    CA: 'America/Los_Angeles', NV: 'America/Los_Angeles',
    OR: 'America/Los_Angeles', WA: 'America/Los_Angeles',
    // Alaska / Hawaii
    AK: 'America/Anchorage', HI: 'Pacific/Honolulu',
    // Canada
    AB: 'America/Edmonton', BC: 'America/Vancouver', MB: 'America/Winnipeg',
    NB: 'America/Halifax', NL: 'America/St_Johns', NS: 'America/Halifax',
    NT: 'America/Yellowknife', NU: 'America/Iqaluit', ON: 'America/Toronto',
    PE: 'America/Halifax', QC: 'America/Toronto', SK: 'America/Regina',
    YT: 'America/Whitehorse',
};
/**
 * Timezone for a promo's market. Uses the first listed region; falls back to
 * ET when the market is missing or unrecognized.
 */
function marketTimeZone(regions) {
    for (const region of regions ?? []) {
        const tz = REGION_TIME_ZONE[region];
        if (tz)
            return tz;
    }
    return TZ;
}
/**
 * Compute the claim-by instant for a promo. The calendar day is anchored to
 * `endedAt` (the game's real end time), falling back to `triggeredAt`, so
 * "same day" always means the day the game finished and "next day" is the day
 * after — even for games that end after midnight.
 * Deadline = claim.nextDay ? next calendar day : same day, at claim.hour:minute
 * (or end of day), in the market's `timeZone`, shifted past Sunday when
 * skipSunday is set.
 * When claim.hoursAfterWin is set, the deadline is a rolling window from
 * `endedAt`, falling back to `triggeredAt`.
 */
function computeClaimBy(triggeredAt, claim, endedAt, timeZone = TZ) {
    if (claim.hoursAfterWin !== undefined) {
        const from = endedAt ?? triggeredAt;
        return new Date(from.getTime() + claim.hoursAfterWin * 3600000);
    }
    const local = partsInTz(endedAt ?? triggeredAt, timeZone);
    let { year, month, day } = local;
    const addDay = () => {
        const t = new Date(Date.UTC(year, month - 1, day + 1));
        year = t.getUTCFullYear();
        month = t.getUTCMonth() + 1;
        day = t.getUTCDate();
    };
    if (claim.nextDay)
        addDay();
    if (claim.skipSunday) {
        const weekday = new Intl.DateTimeFormat('en-US', {
            timeZone,
            weekday: 'short',
        }).format(zonedToUtc(year, month, day, 12, 0, timeZone));
        if (weekday === 'Sun')
            addDay();
    }
    return zonedToUtc(year, month, day, claim.hour ?? 23, claim.minute ?? 59, timeZone);
}
