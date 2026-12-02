import { describe, expect, it } from 'vitest';

import { computeClaimBy } from './time';
import { espnDate } from './espn';

const ET = 'America/New_York';
const fmt = (d: Date) =>
  new Intl.DateTimeFormat('en-US', {
    timeZone: ET,
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);

describe('computeClaimBy', () => {
  it('next day at 10:30 AM ET', () => {
    // Saturday-night game ending ~11 PM ET Friday Jan 9, 2026 (a Friday)
    const t = computeClaimBy(new Date('2026-01-10T04:00:00Z'), {
      nextDay: true,
      hour: 10,
      minute: 30,
    });
    expect(fmt(t)).toBe('Jan 10, 2026, 10:30 AM');
  });

  it('end of next day when no hour given', () => {
    const t = computeClaimBy(new Date('2026-01-10T04:00:00Z'), { nextDay: true });
    expect(fmt(t)).toBe('Jan 10, 2026, 11:59 PM');
  });

  it('skips Sunday to Monday', () => {
    // Saturday game ending ~11 PM ET Sat Jan 10, 2026 — claim day would be Sunday Jan 11
    const t = computeClaimBy(new Date('2026-01-11T04:00:00Z'), {
      nextDay: true,
      hour: 10,
      minute: 30,
      skipSunday: true,
    });
    expect(fmt(t)).toBe('Jan 12, 2026, 10:30 AM');
  });
});

describe('espnDate', () => {
  it('formats yyyymmdd in ET', () => {
    // 2 AM UTC Jan 10 = 9 PM ET Jan 9
    expect(espnDate(new Date('2026-01-10T02:00:00Z'))).toBe('20260109');
  });
});
