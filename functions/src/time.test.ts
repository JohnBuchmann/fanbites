import { describe, expect, it } from 'vitest';

import { computeClaimBy, marketTimeZone } from './time';
import { espnDate, gameEndedAt } from './espn';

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

  it('rolling hoursAfterWin window ignores calendar fields', () => {
    const t = computeClaimBy(new Date('2026-01-10T02:00:00Z'), {
      nextDay: true,
      hour: 10,
      hoursAfterWin: 24,
    });
    expect(t.toISOString()).toBe('2026-01-11T02:00:00.000Z');
  });

  it('hoursAfterWin counts from the real end time when given', () => {
    const t = computeClaimBy(
      new Date('2026-12-02T00:00:00Z'),
      { nextDay: false, hoursAfterWin: 24 },
      new Date('2026-12-02T02:21:31Z'),
    );
    expect(t.toISOString()).toBe('2026-12-03T02:21:31.000Z');
  });

  it('same-night deadline anchors to the end day, not the start day', () => {
    // Game started 11 PM ET Monday Dec 1, ended 1:30 AM ET Tuesday Dec 2.
    // Same-night claim should be Tue Dec 2 11:59 PM ET, not already expired.
    const t = computeClaimBy(
      new Date('2026-12-02T04:00:00Z'),
      { nextDay: false, hour: 23, minute: 59 },
      new Date('2026-12-02T06:30:00Z'),
    );
    expect(fmt(t)).toBe('Dec 2, 2026, 11:59 PM');
  });

  it('honors the market timezone for same-night deadlines', () => {
    // Utah (MT) game ending 11:30 PM MT Dec 1 = 06:30Z Dec 2.
    const t = computeClaimBy(
      new Date('2026-12-02T02:00:00Z'),
      { nextDay: false, hour: 23, minute: 59 },
      new Date('2026-12-02T06:30:00Z'),
      'America/Denver',
    );
    // 11:59 PM MST Dec 1 = 06:59Z Dec 2 — the promo survives the trigger.
    expect(t.toISOString()).toBe('2026-12-02T06:59:00.000Z');
  });
});

describe('marketTimeZone', () => {
  it('maps regions to their dominant timezone', () => {
    expect(marketTimeZone(['UT'])).toBe('America/Denver');
    expect(marketTimeZone(['CA'])).toBe('America/Los_Angeles');
    expect(marketTimeZone(['ON'])).toBe('America/Toronto');
    expect(marketTimeZone(['PA', 'NJ'])).toBe('America/New_York');
  });

  it('falls back to ET', () => {
    expect(marketTimeZone(undefined)).toBe('America/New_York');
    expect(marketTimeZone(['XX'])).toBe('America/New_York');
  });
});

describe('gameEndedAt', () => {
  it('uses the latest NBA play wallclock', () => {
    const end = gameEndedAt({
      plays: [
        { wallclock: '2026-12-02T02:21:21Z' },
        { wallclock: '2026-12-02T02:21:31Z', type: { text: 'End Game' } },
        {},
      ],
    });
    expect(end?.toISOString()).toBe('2026-12-02T02:21:31.000Z');
  });

  it('uses NFL drive plays', () => {
    const end = gameEndedAt({
      plays: [],
      drives: {
        previous: [
          { plays: [{ wallclock: '2026-12-01T04:10:00Z' }] },
          { plays: [{ wallclock: '2026-12-01T04:15:51Z' }] },
        ],
      },
    });
    expect(end?.toISOString()).toBe('2026-12-01T04:15:51.000Z');
  });

  it('returns undefined without wallclocks', () => {
    expect(gameEndedAt({ plays: [{}] })).toBeUndefined();
  });
});

describe('espnDate', () => {
  it('formats yyyymmdd in ET', () => {
    // 2 AM UTC Jan 10 = 9 PM ET Jan 9
    expect(espnDate(new Date('2026-01-10T02:00:00Z'))).toBe('20260109');
  });
});
