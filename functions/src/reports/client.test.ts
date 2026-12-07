import { afterEach, describe, expect, it, vi } from 'vitest';

async function setup() {
  vi.resetModules();
  vi.stubEnv('EXPO_PUBLIC_REPORT_PROMO_URL', 'https://example.com/report');
  return import('../../../src/lib/promo-reports');
}

const report = { requestId: 'request-1234567890', ruleId: 'rule_1', reason: 'other' as const, notes: 'Details' };

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe('report app transport', () => {
  it('requires configuration without calling the network', async () => {
    const { sendPromoReport } = await setup();
    vi.stubEnv('EXPO_PUBLIC_REPORT_PROMO_URL', '');
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    await expect(sendPromoReport(report)).rejects.toThrow("isn't configured");
    expect(fetch).not.toHaveBeenCalled();
  });

  it('allows another report immediately after a successful send', async () => {
    const { sendPromoReport } = await setup();
    const fetch = vi.fn().mockImplementation(async () => new Response('{"sent":true}'));
    vi.stubGlobal('fetch', fetch);
    await sendPromoReport(report);
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual(report);
    await sendPromoReport({ ...report, requestId: 'another-request-12345' });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it.each([
    [400, 'check your reason'], [404, 'no longer available'], [413, 'check your reason'],
    [429, 'Too many reports'], [503, "couldn't be sent"],
  ])('maps HTTP %s to an actionable error', async (status, message) => {
    const { sendPromoReport } = await setup();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status })));
    await expect(sendPromoReport(report)).rejects.toThrow(message);
  });

  it('rejects unconfirmed success and handles offline failures', async () => {
    const { sendPromoReport } = await setup();
    const fetch = vi.fn().mockResolvedValue(new Response('{}'));
    vi.stubGlobal('fetch', fetch);
    await expect(sendPromoReport(report)).rejects.toThrow("Couldn't confirm");
    fetch.mockRejectedValueOnce(new TypeError('Network request failed'));
    await expect(sendPromoReport(report)).rejects.toThrow('internet connection');
  });

  it('aborts a hung request after 25 seconds', async () => {
    const { sendPromoReport } = await setup();
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn((_url, options) => new Promise((_resolve, reject) => {
      options.signal.addEventListener('abort', () => reject(new Error('aborted')));
    })));
    const result = expect(sendPromoReport(report)).rejects.toThrow('timed out');
    await vi.advanceTimersByTimeAsync(25_000);
    await result;
  });
});
