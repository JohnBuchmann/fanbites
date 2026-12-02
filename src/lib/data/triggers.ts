import { addHours, subHours } from 'date-fns';

import type { TriggeredPromo, UpcomingGame } from '@/lib/types';

const now = new Date();
const hoursAgo = (h: number) => subHours(now, h).toISOString();
const hoursFromNow = (h: number) => addHours(now, h).toISOString();

export const ACTIVE_TRIGGERS: TriggeredPromo[] = [
  {
    id: 'trig_1',
    ruleId: 'rule_76ers_nuggets',
    teamId: 'nba_76ers',
    gameInfo: '76ers vs. Celtics — 2 consecutive missed FTs in Q4',
    triggeredAt: hoursAgo(9),
    claimBy: hoursFromNow(3),
  },
  {
    id: 'trig_2',
    ruleId: 'rule_nuggets_mcds',
    teamId: 'nba_nuggets',
    gameInfo: 'Nuggets 118 — Suns 104 (110+ points scored)',
    triggeredAt: hoursAgo(14),
    claimBy: hoursFromNow(10),
  },
];

export const TRIGGER_HISTORY: TriggeredPromo[] = [
  {
    id: 'hist_1',
    ruleId: 'rule_76ers_nuggets',
    teamId: 'nba_76ers',
    gameInfo: '76ers vs. Trail Blazers — 8-ct Nuggets',
    triggeredAt: hoursAgo(96),
    claimBy: hoursAgo(80),
  },
  {
    id: 'hist_2',
    ruleId: 'rule_celtics_dunkin',
    teamId: 'nba_celtics',
    gameInfo: 'Celtics 121 — Knicks 108 (win)',
    triggeredAt: hoursAgo(120),
    claimBy: hoursAgo(104),
  },
];

export const UPCOMING_GAMES: UpcomingGame[] = [
  { teamId: 'nba_76ers', opponent: 'New York Knicks', date: hoursFromNow(22), isHome: true },
  { teamId: 'nba_nuggets', opponent: 'Los Angeles Lakers', date: hoursFromNow(26), isHome: true },
  { teamId: 'nba_celtics', opponent: 'Miami Heat', date: hoursFromNow(30), isHome: false },
  { teamId: 'nba_lakers', opponent: 'Denver Nuggets', date: hoursFromNow(26), isHome: false },
  { teamId: 'nba_warriors', opponent: 'Phoenix Suns', date: hoursFromNow(40), isHome: true },
];
