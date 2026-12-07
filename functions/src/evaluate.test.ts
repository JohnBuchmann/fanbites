import { describe, expect, it } from 'vitest';

import type { EspnEvent, EspnSummary } from './espn';
import {
  countConsecutiveMissedFtPairs,
  countDunks,
  countQuarterMadeFreeThrows,
  evaluateRule,
  getLargestScoringRun,
  isGameFinal,
  matcheTeamAndVenue,
} from './evaluate';
import type { PromoRule } from './types';

const PHI = '20'; // 76ers ESPN id
const BOS = '2'; // Celtics ESPN id

function makeEvent(over: Partial<EspnEvent> = {}): EspnEvent {
  return {
    id: '401',
    date: '2026-01-10T00:00Z',
    season: { type: 2, slug: 'regular-season' },
    status: { type: { completed: true, state: 'post' } },
    competitions: [
      {
        competitors: [
          { homeAway: 'home', winner: true, score: '118', team: { id: PHI, displayName: 'Philadelphia 76ers' } },
          { homeAway: 'away', winner: false, score: '104', team: { id: BOS, displayName: 'Boston Celtics' } },
        ],
      },
    ],
    ...over,
  };
}

function makeRule(over: Partial<PromoRule> = {}): PromoRule {
  return {
    id: 'rule_1',
    teamId: 'nba_76ers',
    restaurant: 'Chick-fil-A',
    reward: 'Free nuggets',
    triggerDescription: '',
    triggerType: 'win',
    venue: 'home',
    claim: { nextDay: true },
    claimDeadline: 'tomorrow',
    status: 'active',
    seasonTypes: ['regular'],
    ...over,
  };
}

function ftPlay(period: number, teamId: string, made: boolean) {
  return {
    period: { number: period },
    team: { id: teamId },
    scoringPlay: made,
    type: { text: 'Free Throw - 2 of 2' },
  };
}

describe('isGameFinal / matcheTeamAndVenue', () => {
  it('detects final games and venue', () => {
    const event = makeEvent();
    expect(isGameFinal(event)).toBe(true);
    expect(matcheTeamAndVenue(event, PHI, 'home')).toBe(true);
    expect(matcheTeamAndVenue(event, PHI, 'away')).toBe(false);
    expect(matcheTeamAndVenue(event, BOS, 'home')).toBe(false);
    expect(matcheTeamAndVenue(event, '99', 'any')).toBe(false);
  });
});

describe('evaluateRule season eligibility', () => {
  const rule = makeRule({ seasonTypes: ['playoffs', 'cup_knockout'] });

  function cupEvent(headline: string): EspnEvent {
    const event = makeEvent();
    event.competitions[0].notes = [{ type: 'event', headline }];
    return event;
  }

  it.each(['NBA Cup - Quarterfinals', 'NBA Cup - Semifinals', 'NBA Cup Championship', 'NBA Cup - Final'])(
    'allows %s',
    (headline) => {
      expect(evaluateRule(rule, cupEvent(headline), PHI).triggered).toBe(true);
    },
  );

  it.each(['NBA Cup - Group Play', 'NBA Cup', 'Conference Semifinals'])(
    'rejects non-knockout metadata: %s',
    (headline) => {
      expect(evaluateRule(rule, cupEvent(headline), PHI).triggered).toBe(false);
    },
  );

  it('rejects ordinary regular-season wins', () => {
    expect(evaluateRule(rule, makeEvent(), PHI).triggered).toBe(false);
  });

  it('allows playoffs but not for regular-season-only rules', () => {
    const event = makeEvent({ season: { type: 3, slug: 'post-season' } });
    expect(evaluateRule(rule, event, PHI).triggered).toBe(true);
    expect(evaluateRule(makeRule(), event, PHI).triggered).toBe(false);
  });

  it('keeps regular-season eligibility for Cup games', () => {
    expect(evaluateRule(makeRule(), cupEvent('NBA Cup - Quarterfinals'), PHI).triggered).toBe(true);
    expect(evaluateRule(makeRule(), cupEvent('NBA Cup - Group Play'), PHI).triggered).toBe(true);
  });

  it('allows preseason only when configured', () => {
    const event = makeEvent({ season: { type: 1, slug: 'pre-season' } });
    expect(evaluateRule(makeRule({ seasonTypes: ['preseason', 'regular'] }), event, PHI).triggered).toBe(true);
    expect(evaluateRule(makeRule(), event, PHI).triggered).toBe(false);
  });

  it('rejects missing or unknown season metadata', () => {
    expect(evaluateRule(rule, makeEvent({ season: undefined }), PHI).triggered).toBe(false);
    expect(evaluateRule(makeRule(), makeEvent({ season: { type: 99 } }), PHI).triggered).toBe(false);
  });

  it('still requires the trigger to be satisfied', () => {
    expect(evaluateRule(rule, cupEvent('NBA Cup Championship'), BOS).triggered).toBe(false);
  });
});

describe('evaluateRule', () => {
  it('win', () => {
    expect(evaluateRule(makeRule({ triggerType: 'win' }), makeEvent(), PHI).triggered).toBe(true);
    const loss = evaluateRule(makeRule({ triggerType: 'win' }), makeEvent(), BOS);
    expect(loss.triggered).toBe(false);
  });

  it('score_threshold', () => {
    const rule = makeRule({ triggerType: 'score_threshold', triggerValue: 110 });
    expect(evaluateRule(rule, makeEvent(), PHI).triggered).toBe(true);
    const low = makeRule({ triggerType: 'score_threshold', triggerValue: 120 });
    expect(evaluateRule(low, makeEvent(), PHI).triggered).toBe(false);
  });

  it('opponent_score_under requires a win', () => {
    const rule = makeRule({ triggerType: 'opponent_score_under', triggerValue: 111 });
    expect(evaluateRule(rule, makeEvent(), PHI).triggered).toBe(true);
    // Away team lost — no trigger even though PHI under... 118 > 111 anyway:
    expect(evaluateRule(rule, makeEvent(), BOS).triggered).toBe(false);
    const tight = makeRule({ triggerType: 'opponent_score_under', triggerValue: 100 });
    expect(evaluateRule(tight, makeEvent(), PHI).triggered).toBe(false);
  });

  it('three_pointers from box score', () => {
    const summary: EspnSummary = {
      boxscore: {
        teams: [
          {
            team: { id: PHI },
            statistics: [{ name: 'threePointFieldGoalsMade-threePointFieldGoalsAttempted', displayValue: '14-38' }],
          },
        ],
      },
    };
    const rule = makeRule({ triggerType: 'three_pointers', triggerValue: 12 });
    expect(evaluateRule(rule, makeEvent(), PHI, summary).triggered).toBe(true);
    const high = makeRule({ triggerType: 'three_pointers', triggerValue: 15 });
    expect(evaluateRule(high, makeEvent(), PHI, summary).triggered).toBe(false);
  });

  it('scoring_run finds the largest unanswered run', () => {
    const summary: EspnSummary = {
      plays: [
        { team: { id: PHI }, scoringPlay: true, scoreValue: 3 },
        { team: { id: PHI }, scoringPlay: true, scoreValue: 2 },
        { team: { id: BOS }, scoringPlay: true, scoreValue: 2 },
        { team: { id: PHI }, scoringPlay: true, scoreValue: 3 },
        { team: { id: PHI }, scoringPlay: true, scoreValue: 3 },
        { team: { id: PHI }, scoringPlay: true, scoreValue: 2 },
      ],
    };
    expect(getLargestScoringRun(summary, PHI)).toBe(8);
    const rule = makeRule({ triggerType: 'scoring_run', triggerValue: 10 });
    expect(evaluateRule(rule, makeEvent(), PHI, summary).triggered).toBe(false);
  });

  it('quarter_made_ft counts fourth-quarter makes', () => {
    const summary: EspnSummary = {
      plays: [
        ftPlay(3, PHI, true),
        ftPlay(4, PHI, true),
        ftPlay(4, PHI, true),
        ftPlay(4, PHI, false),
        ftPlay(4, BOS, true),
      ],
    };
    expect(countQuarterMadeFreeThrows(summary, PHI)).toBe(2);
    const rule = makeRule({ triggerType: 'quarter_made_ft', triggerValue: 2 });
    expect(evaluateRule(rule, makeEvent(), PHI, summary).triggered).toBe(true);
  });

  it('team_dunks counts dunk scoring plays', () => {
    const summary: EspnSummary = {
      plays: [
        { team: { id: PHI }, scoringPlay: true, type: { text: 'Driving Dunk' } },
        { team: { id: PHI }, scoringPlay: true, type: { text: 'Alley Oop Dunk' } },
        { team: { id: PHI }, scoringPlay: true, type: { text: 'Layup' } },
        { team: { id: BOS }, scoringPlay: true, type: { text: 'Dunk' } },
      ],
    };
    expect(countDunks(summary, PHI)).toBe(2);
    const rule = makeRule({ triggerType: 'team_dunks', triggerValue: 2 });
    expect(evaluateRule(rule, makeEvent(), PHI, summary).triggered).toBe(true);
  });

  it('team_blocks from box score', () => {
    const summary: EspnSummary = {
      boxscore: {
        teams: [
          {
            team: { id: PHI },
            statistics: [{ name: 'blocks', displayValue: '9' }],
          },
        ],
      },
    };
    const rule = makeRule({ triggerType: 'team_blocks', triggerValue: 9 });
    expect(evaluateRule(rule, makeEvent(), PHI, summary).triggered).toBe(true);
    const high = makeRule({ triggerType: 'team_blocks', triggerValue: 10 });
    expect(evaluateRule(high, makeEvent(), PHI, summary).triggered).toBe(false);
  });

  it('tip_off_win detects the jump-ball winner', () => {
    const summary: EspnSummary = {
      plays: [
        { period: { number: 1 }, team: { id: PHI }, type: { text: 'Jump Ball' } },
        { period: { number: 1 }, team: { id: PHI }, scoringPlay: true, scoreValue: 2 },
      ],
    };
    const rule = makeRule({ triggerType: 'tip_off_win' });
    expect(evaluateRule(rule, makeEvent(), PHI, summary).triggered).toBe(true);
    expect(evaluateRule(rule, makeEvent(), BOS, summary).triggered).toBe(false);
  });

  it('quarter_outscore compares points in the given quarter', () => {
    const summary: EspnSummary = {
      plays: [
        { period: { number: 3 }, team: { id: PHI }, scoringPlay: true, scoreValue: 3 },
        { period: { number: 3 }, team: { id: PHI }, scoringPlay: true, scoreValue: 2 },
        { period: { number: 3 }, team: { id: BOS }, scoringPlay: true, scoreValue: 2 },
        { period: { number: 4 }, team: { id: BOS }, scoringPlay: true, scoreValue: 3 },
      ],
    };
    const rule = makeRule({ triggerType: 'quarter_outscore', triggerValue: 3 });
    expect(evaluateRule(rule, makeEvent(), PHI, summary).triggered).toBe(true);
    const q4 = makeRule({ triggerType: 'quarter_outscore', triggerValue: 4 });
    expect(evaluateRule(q4, makeEvent(), PHI, summary).triggered).toBe(false);
  });

  it('quarter_missed_ft counts opponent fourth-quarter misses', () => {
    const summary: EspnSummary = {
      plays: [
        ftPlay(4, BOS, false),
        ftPlay(4, BOS, false),
        ftPlay(3, BOS, false), // wrong quarter — ignored
        ftPlay(4, PHI, false), // our team — ignored
      ],
    };
    const rule = makeRule({ triggerType: 'quarter_missed_ft', triggerValue: 2 });
    expect(evaluateRule(rule, makeEvent(), PHI, summary).triggered).toBe(true);
    const high = makeRule({ triggerType: 'quarter_missed_ft', triggerValue: 3 });
    expect(evaluateRule(high, makeEvent(), PHI, summary).triggered).toBe(false);
  });

  it('consecutive_missed_ft', () => {
    const rule = makeRule({ triggerType: 'consecutive_missed_ft', triggerValue: 1 });
    const summary: EspnSummary = {
      plays: [ftPlay(4, BOS, false), ftPlay(4, BOS, false)],
    };
    expect(evaluateRule(rule, makeEvent(), PHI, summary).triggered).toBe(true);
  });
});

// ---------- NFL (drives-based summaries) ----------

const SEA = '26'; // Seahawks
const TB = '27'; // Buccaneers (opponent)

function nflSummary(over: Partial<EspnSummary> = {}): EspnSummary {
  return {
    scoringPlays: [
      { team: { id: SEA }, period: { number: 1 }, type: { text: 'Passing Touchdown' } },
      { team: { id: TB }, period: { number: 2 }, type: { text: 'Field Goal Good' } },
      { team: { id: SEA }, period: { number: 3 }, type: { text: 'Rushing Touchdown' } },
      { team: { id: SEA }, period: { number: 3 }, type: { text: 'Field Goal Good' } },
    ],
    drives: {
      previous: [
        {
          team: { id: SEA },
          isScore: true,
          result: 'TD',
          plays: [
            { type: { text: 'Passing Touchdown' }, scoringPlay: true, start: { down: 2, yardsToEndzone: 30, team: { id: SEA } } },
          ],
        },
        {
          team: { id: TB },
          isScore: false,
          result: 'DOWNS',
          plays: [
            { type: { text: 'Sack' }, start: { down: 3, yardsToEndzone: 15, team: { id: TB } } },
            { type: { text: 'Field Goal Missed' }, statYardage: 44, start: { down: 4, yardsToEndzone: 10, team: { id: TB } } },
            { text: 'pass is intercepted', isTurnover: true, start: { down: 2, yardsToEndzone: 18, team: { id: TB } } },
          ],
        },
        {
          team: { id: SEA },
          isScore: false,
          result: 'PUNT',
          plays: [
            { type: { text: 'Field Goal Good' }, statYardage: 47, scoringPlay: true, start: { down: 4, yardsToEndzone: 29, team: { id: SEA } } },
          ],
        },
      ],
    },
    ...over,
  };
}

describe('evaluateRule (NFL)', () => {
  it('team_touchdowns counts all TD scoring plays', () => {
    const rule = makeRule({ triggerType: 'team_touchdowns', triggerValue: 2 });
    expect(evaluateRule(rule, makeEvent(), SEA, nflSummary()).triggered).toBe(true);
  });

  it('team_passing_td counts only passing TDs', () => {
    const rule = makeRule({ triggerType: 'team_passing_td', triggerValue: 2 });
    expect(evaluateRule(rule, makeEvent(), SEA, nflSummary()).triggered).toBe(false);
    expect(evaluateRule(makeRule({ triggerType: 'team_passing_td', triggerValue: 1 }), makeEvent(), SEA, nflSummary()).triggered).toBe(true);
  });

  it('team_sacks counts sacks in opponent drives', () => {
    const rule = makeRule({ triggerType: 'team_sacks', triggerValue: 1 });
    expect(evaluateRule(rule, makeEvent(), SEA, nflSummary()).triggered).toBe(true);
  });

  it('team_interceptions counts opponent-drive picks', () => {
    const rule = makeRule({ triggerType: 'team_interceptions', triggerValue: 1 });
    expect(evaluateRule(rule, makeEvent(), SEA, nflSummary()).triggered).toBe(true);
  });

  it('team_made_fg / opponent_missed_fg / long_field_goal', () => {
    const s = nflSummary();
    expect(evaluateRule(makeRule({ triggerType: 'team_made_fg', triggerValue: 1 }), makeEvent(), SEA, s).triggered).toBe(true);
    expect(evaluateRule(makeRule({ triggerType: 'opponent_missed_fg', triggerValue: 1 }), makeEvent(), SEA, s).triggered).toBe(true);
    expect(evaluateRule(makeRule({ triggerType: 'long_field_goal', triggerValue: 40 }), makeEvent(), SEA, s).triggered).toBe(true);
    expect(evaluateRule(makeRule({ triggerType: 'long_field_goal', triggerValue: 50 }), makeEvent(), SEA, s).triggered).toBe(false);
  });

  it('third_quarter_score / first_drive_score / fourth_down_stop / red_zone_stop', () => {
    const s = nflSummary();
    expect(evaluateRule(makeRule({ triggerType: 'third_quarter_score' }), makeEvent(), SEA, s).triggered).toBe(true);
    expect(evaluateRule(makeRule({ triggerType: 'first_drive_score' }), makeEvent(), SEA, s).triggered).toBe(true);
    expect(evaluateRule(makeRule({ triggerType: 'fourth_down_stop' }), makeEvent(), SEA, s).triggered).toBe(true);
    // TB drive reached the 10/15-yard line without scoring = red zone stop for SEA
    expect(evaluateRule(makeRule({ triggerType: 'red_zone_stop' }), makeEvent(), SEA, s).triggered).toBe(true);
  });

  it('scoring_run uses scoringPlays for NFL', () => {
    const s = nflSummary({
      scoringPlays: [
        { team: { id: SEA }, type: { text: 'Passing Touchdown' } },
        { team: { id: SEA }, type: { text: 'Rushing Touchdown' } },
        { team: { id: TB }, type: { text: 'Field Goal Good' } },
      ],
    });
    expect(getLargestScoringRun(s, SEA)).toBe(12);
  });
});

describe('countConsecutiveMissedFtPairs', () => {
  it('counts pairs only in 2nd half, resets on makes', () => {
    const summary: EspnSummary = {
      plays: [
        ftPlay(2, BOS, false), ftPlay(2, BOS, false), // 1st half — ignored
        ftPlay(4, BOS, false), ftPlay(4, BOS, false), // pair 1
        ftPlay(4, BOS, true),                          // make resets
        ftPlay(4, BOS, false), ftPlay(4, BOS, false), ftPlay(4, BOS, false), // pair 2 + leftover
        ftPlay(4, PHI, false), ftPlay(4, PHI, false), // our team — ignored
      ],
    };
    expect(countConsecutiveMissedFtPairs(summary, BOS)).toBe(2);
  });
});
