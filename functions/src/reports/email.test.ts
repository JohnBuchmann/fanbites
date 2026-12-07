import { afterEach, describe, expect, it, vi } from 'vitest';

import type { PromoReportRequest, PromoRule, Team } from '../types';
import { EmailRateLimitError, sendReportEmail } from './email';

const report: PromoReportRequest = { requestId: 'request-1234567890', ruleId: 'rule_1', reason: 'other', notes: '<script>private notes</script>' };
const rule = { restaurant: 'Restaurant', reward: 'Fries', triggerDescription: 'Win', claimDeadline: 'Tomorrow' } as PromoRule;
const team = { city: 'City', name: 'Team' } as Team;
const config = { apiKey: 'test-secret', from: 'Reports <reports@example.com>', to: 'owner@example.com' };

afterEach(() => vi.unstubAllGlobals());

describe('Resend transport', () => {
  it('sends plain text to a fixed recipient and keeps unchanged retries deterministic', async () => {
    const fetch = vi.fn().mockImplementation(async () => new Response(JSON.stringify({ id: 'email_1' }), { status: 200 }));
    vi.stubGlobal('fetch', fetch);
    await sendReportEmail(report, rule, team, undefined, config);
    await sendReportEmail(report, rule, team, undefined, config);
    const options = fetch.mock.calls[0][1];
    expect(fetch.mock.calls[0][0]).toBe('https://api.resend.com/emails');
    expect(JSON.parse(options.body)).toMatchObject({ from: config.from, to: [config.to], subject: 'FanBites: problem reported' });
    expect(JSON.parse(options.body).html).toBeUndefined();
    expect(JSON.parse(options.body).text).toContain(report.notes);
    expect(fetch.mock.calls[1][1].headers['Idempotency-Key']).toBe(options.headers['Idempotency-Key']);
    await sendReportEmail({ ...report, notes: 'Changed' }, rule, team, undefined, config);
    expect(fetch.mock.calls[2][1].headers['Idempotency-Key']).not.toBe(options.headers['Idempotency-Key']);
    await sendReportEmail({ ...report, requestId: 'new-request-123456' }, rule, team, undefined, config);
    expect(fetch.mock.calls[3][1].headers['Idempotency-Key']).not.toBe(options.headers['Idempotency-Key']);
  });

  it('sends missing-promo reports with team context and no undefined rule details', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'email_2' }), { status: 200 }));
    vi.stubGlobal('fetch', fetch);
    await sendReportEmail({ requestId: report.requestId, teamId: 'team_1', reason: 'missing_promo', notes: 'Free pizza after a win' }, undefined, team, undefined, config);
    const payload = JSON.parse(fetch.mock.calls[0][1].body);
    expect(payload.text).toContain('Reason: Missing promo');
    expect(payload.text).toContain('Team: City Team');
    expect(payload.text).toContain('Team ID: team_1');
    expect(payload.text).toContain('Free pizza after a win');
    expect(payload.text).not.toContain('undefined');
  });

  it.each([400, 401, 429, 500])('rejects provider status %s without exposing its body', async (status) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('private provider data', { status })));
    await expect(sendReportEmail(report, rule, team, undefined, config)).rejects.not.toThrow('private provider data');
    if (status === 429) await expect(sendReportEmail(report, rule, team, undefined, config)).rejects.toBeInstanceOf(EmailRateLimitError);
  });

  it('rejects invalid responses and bounded transport failures', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetch);
    await expect(sendReportEmail(report, rule, team, undefined, config)).rejects.toThrow('Invalid email provider response');
    expect(fetch.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
    fetch.mockRejectedValueOnce(new DOMException('Timed out', 'TimeoutError'));
    await expect(sendReportEmail(report, rule, team, undefined, config)).rejects.toThrow('Timed out');
  });

  it('does not send when configuration is missing or contains header injection', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    for (const invalid of [{ ...config, apiKey: '' }, { ...config, to: 'owner\r\nBcc: other' }]) {
      await expect(sendReportEmail(report, rule, team, undefined, invalid)).rejects.toThrow('configuration');
    }
    expect(fetch).not.toHaveBeenCalled();
  });
});
