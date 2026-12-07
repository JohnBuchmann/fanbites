// Mirrors the app's src/lib/types.ts — keep in sync.
export type LeagueId = "nba" | "nfl" | "nhl";

export interface Team {
  id: string;
  name: string;
  alternateName?: string;
  city: string;
  abbreviation: string;
  league: LeagueId;
  espnId: string;
  colors: { primary: string; secondary: string };
  /** Metro market used to group teams for the "local market" picker, e.g. "Philadelphia". */
  market: string;
  marketNote: string;
}

export type TriggerType =
  | "win"
  | "score_threshold"
  | "opponent_score_under"
  | "consecutive_missed_ft"
  | "three_pointers"
  | "scoring_run"
  | "quarter_made_ft"
  | "team_dunks"
  | "quarter_outscore"
  | "tip_off_win"
  | "team_blocks"
  | "quarter_missed_ft"
  | "quarter_buzzer_beater"
  // NFL
  | "team_touchdowns"
  | "team_passing_td"
  | "team_sacks"
  | "team_interceptions"
  | "team_made_fg"
  | "opponent_missed_fg"
  | "long_field_goal"
  | "third_quarter_score"
  | "first_drive_score"
  | "fourth_down_stop"
  | "red_zone_stop"
  // NHL
  | "team_goals"
  | "empty_net_goal"
  | "same_period_goals"
  | "first_goal"
  | "penalty_kill"
  | "period_goal"
  | "power_play_goal"
  | "shutout_win"
  | "special_game";

export type RewardImageKey =
  | "antojitos"
  | "breakfast-taco"
  | "burger"
  | "chicken-sandwich"
  | "coffee"
  | "frosty"
  | "nuggets"
  | "taco"
  | "fries"
  | "pizza"
  | "hotdog"
  | "cheese-curds"
  | "sub"
  | "biscuit"
  | "breakfast-sandwich"
  | "burrito"
  | "chili"
  | "rotisserie"
  | "sandwich"
  | "sizzli"
  | "soda"
  | "waffle-fries"
  | "wings"
  | "generic";

export interface MarketRegion {
  /** ISO-style 2-letter US state or Canadian province codes, e.g. "WI", "PA", "ON". */
  regions?: string[];
}

export interface ClaimRule {
  /** Claim window opens the day after the game (vs. same day). */
  nextDay: boolean;
  /** Local cutoff time in the market's timezone, e.g. 10:30 AM. Omitted = end of day. */
  hour?: number;
  minute?: number;
  /** Push deadline to Monday when the claim day lands on a Sunday. */
  skipSunday?: boolean;
  /** Rolling window: deadline is N hours after the trigger. Overrides the other fields. */
  hoursAfterWin?: number;
}

/** How the reward is redeemed. Omitted = 'app' (deep-link into the restaurant app). */
export type ClaimMethod = "app" | "in-store" | "online" | "text";

export interface PromoRule {
  id: string;
  teamId: string;
  restaurant: string;
  reward: string;
  rewardImage?: RewardImageKey;
  triggerDescription: string;
  triggerType: TriggerType;
  triggerValue?: number;
  venue: "home" | "away" | "any";
  claim: ClaimRule;
  claimDeadline: string;
  /** Redemption channel; defaults to 'app'. */
  claimMethod?: ClaimMethod;
  /** Destination for the claim action: web URL or sms: link. */
  claimUrl?: string;
  redemptionNote?: string;
  finePrint?: string;
  market?: MarketRegion;
  status: "active" | "offseason";
  seasonTypes: string[];
}

export interface TriggeredPromo {
  id: string;
  ruleId: string;
  teamId: string;
  gameInfo: string;
  triggeredAt: string;
  claimBy: string;
}

export type PromoReportReason =
  | "missing_promo"
  | "incorrect_details"
  | "unavailable"
  | "not_honored"
  | "broken_link"
  | "other";

export interface PromoReportRequest {
  requestId: string;
  ruleId?: string;
  teamId?: string;
  triggeredPromoId?: string;
  reason: PromoReportReason;
  notes?: string;
}

export interface PromoReportResponse {
  sent: true;
}

export interface PromoSuggestion {
  id: string;
  teamId: string;
  suggestedRule: Omit<PromoRule, "id" | "status">;
  changeType: "new" | "changed" | "removed";
  sources: string[];
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}
