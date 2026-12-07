import { describe, expect, it, vi } from 'vitest';
import { createReportHandler } from './submit-promo-report';

const body = { ruleId: 'rule_1', reason: 'incorrect_details', notes: ' Wrong offer ', requestId: 'request-1234567890' };
const rule = { teamId: 'team_1', restaurant: 'Restaurant', reward: 'Free fries', status: 'offseason' };
const team = { city: 'Philadelphia', name: 'Team' };

function setup(overrides: Record<string, unknown> = {}) {
  const docs: Record<string, unknown> = { 'promoRules/rule_1': rule, 'teams/team_1': team, ...overrides };
  const read = vi.fn(async (collection: string, id: string) => docs[`${collection}/${id}`]);
  const send = vi.fn(async () => undefined);
  const handler = createReportHandler({ read, send });
  const request = (value: unknown = body, extra = {}) => handler({ method: 'POST', contentType: 'application/json', size: 200, body: value, ...extra });
  return { read, send, request };
}

describe('promo email endpoint', () => {
  it('reads canonical context, trims notes and accepts offseason rules without writes', async () => {
    const { request, send, read } = setup();
    expect((await request()).status).toBe(200);
    expect(read.mock.calls).toEqual([['promoRules', 'rule_1'], ['teams', 'team_1']]);
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ notes: 'Wrong offer' }), rule, team, undefined);
  });

  it('accepts missing-promo reports using canonical team context without a rule', async () => {
    const { request, send, read } = setup();
    const report = { requestId: body.requestId, teamId: 'team_1', reason: 'missing_promo', notes: ' Free pizza ' };
    expect((await request(report)).status).toBe(200);
    expect(read.mock.calls).toEqual([['teams', 'team_1']]);
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ teamId: 'team_1', notes: 'Free pizza' }), undefined, team, undefined);
    expect((await setup().request({ ...report, teamId: 'missing' })).status).toBe(404);
  });

  it.each([
    { teamId: '../bad', reason: 'missing_promo' },
    { teamId: 'team_1', ruleId: 'rule_1', reason: 'missing_promo' },
    { teamId: 'team_1', reason: 'missing_promo', triggeredPromoId: 'game_1' },
    { teamId: 'team_1', reason: 'broken_link' },
    { reason: 'missing_promo' },
  ])('rejects invalid team report %j', async (report) => {
    const { request, send, read } = setup();
    expect((await request({ requestId: body.requestId, ...report })).status).toBe(400);
    expect(send).not.toHaveBeenCalled();
    expect(read).not.toHaveBeenCalled();
  });

  it('includes expired occurrences and rejects mismatched occurrences', async () => {
    const occurrence = { ruleId: 'rule_1', teamId: 'team_1', claimBy: '2020-01-01', gameInfo: 'Game' };
    const { request, send } = setup({ 'triggeredPromos/game_1': occurrence });
    expect((await request({ ...body, triggeredPromoId: 'game_1' })).status).toBe(200);
    expect(send).toHaveBeenCalledWith(expect.any(Object), rule, team, occurrence);
    const mismatch = setup({ 'triggeredPromos/game_1': { ...occurrence, ruleId: 'other' } });
    expect((await mismatch.request({ ...body, triggeredPromoId: 'game_1' })).status).toBe(404);
    expect(mismatch.send).not.toHaveBeenCalled();
  });

  it.each([
    null, [], { ...body, reason: 'invalid' }, { ...body, ruleId: '../bad' },
    { ...body, requestId: 'short' }, { ...body, notes: 'x'.repeat(1001) },
    { ...body, notes: 42 }, { ...body, to: 'attacker' }, { ...body, triggeredPromoId: '' },
  ])('rejects invalid payload %j without email', async (value) => {
    const { request, send, read } = setup();
    expect((await request(value)).status).toBe(400);
    expect(send).not.toHaveBeenCalled();
    expect(read).not.toHaveBeenCalled();
  });

  it.each([
    [{ method: 'GET' }, 405], [{ contentType: 'text/plain' }, 415], [{ size: 9000 }, 413],
  ])('checks HTTP envelope %j', async (extra, status) => {
    const { request, send } = setup();
    expect((await request(body, extra)).status).toBe(status);
    expect(send).not.toHaveBeenCalled();
  });

  it('rejects missing rules, teams and occurrences', async () => {
    for (const docs of [{ 'promoRules/rule_1': undefined }, { 'teams/team_1': undefined }]) {
      expect((await setup(docs).request()).status).toBe(404);
    }
    expect((await setup().request({ ...body, triggeredPromoId: 'missing' })).status).toBe(404);
  });

  it('sanitizes read/provider errors and does not claim success', async () => {
    const { request, send, read } = setup();
    send.mockRejectedValueOnce(new Error('private API key and notes'));
    expect(await request()).toEqual({ status: 503, body: { error: 'send_failed' } });
    read.mockRejectedValueOnce(new Error('private database error'));
    expect((await request()).status).toBe(503);
  });

  it('bounds process-local requests before database reads', async () => {
    const { request, read } = setup();
    for (let i = 0; i < 60; i++) await request();
    expect((await request()).status).toBe(429);
    expect(read).toHaveBeenCalledTimes(120);
  });
});
