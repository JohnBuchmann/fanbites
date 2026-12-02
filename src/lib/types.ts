import { LeagueId } from "./data/leagues";

export interface Team {
  id: string;
  name: string;
  city: string;
  abbreviation: string;
  league: LeagueId;
  espnId: string;
  colors: { primary: string; secondary: string };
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
  | "red_zone_stop";

export type RewardImageKey =
  | "antojitos"
  | "breakfast-taco"
  | "burger"
  | "chicken-sandwich"
  | "coffee"
  | "frosty"
  | "nuggets"
  | "taco"
  | "generic";

export interface ClaimRule {
  nextDay: boolean;
  /** Local cutoff time, e.g. 10:30 AM. Omitted = end of day. */
  hour?: number;
  minute?: number;
  skipSunday?: boolean;
}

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
  redemptionNote?: string;
  finePrint?: string;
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

export interface UpcomingGame {
  teamId: string;
  opponent: string;
  date: string;
  isHome: boolean;
}

export interface RestaurantBrand {
  restaurant: string;
  colors: { primary: string; foreground: string };
}

export interface RestaurantLink {
  restaurant: string;
  appScheme: string;
  appStoreUrl: string;
  playStoreUrl: string;
}
