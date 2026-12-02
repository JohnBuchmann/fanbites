const TZ = 'America/New_York';

function partsInTz(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return { year: get('year'), month: get('month'), day: get('day'), hour: get('hour'), minute: get('minute'), weekday: new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' }).format(date) };
}

/** Convert a wall-clock time in `tz` to a UTC instant (single-offset correction). */
export function zonedToUtc(
  y: number, mo: number, d: number, h: number, mi: number,
  timeZone = TZ,
): Date {
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const local = partsInTz(new Date(guess), timeZone);
  const produced = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute);
  return new Date(guess - (produced - guess));
}

export interface ClaimRule {
  nextDay: boolean;
  hour?: number;
  minute?: number;
  skipSunday?: boolean;
}

/**
 * Compute the claim-by instant for a trigger that fired at `triggeredAt`.
 * Deadline = claim.nextDay ? next calendar day : same day, at claim.hour:minute
 * (or end of day), in ET, shifted past Sunday when skipSunday is set.
 */
export function computeClaimBy(triggeredAt: Date, claim: ClaimRule): Date {
  const local = partsInTz(triggeredAt, TZ);
  let { year, month, day } = local;
  const addDay = () => {
    const t = new Date(Date.UTC(year, month - 1, day + 1));
    year = t.getUTCFullYear();
    month = t.getUTCMonth() + 1;
    day = t.getUTCDate();
  };
  if (claim.nextDay) addDay();
  if (claim.skipSunday) {
    const weekday = new Intl.DateTimeFormat('en-US', {
      timeZone: TZ,
      weekday: 'short',
    }).format(zonedToUtc(year, month, day, 12, 0));
    if (weekday === 'Sun') addDay();
  }
  return zonedToUtc(year, month, day, claim.hour ?? 23, claim.minute ?? 59);
}
