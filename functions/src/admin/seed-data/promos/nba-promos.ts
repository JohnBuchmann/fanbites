import type { CatalogPromoRule } from "../types";

export const NBA_PROMOS: CatalogPromoRule[] = [
  {
    id: "rule_76ers_nuggets",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_76ers",
    restaurant: "Chick-fil-A",
    reward: "Free 8-ct Chicken Nuggets",
    rewardImage: "nuggets",
    triggerDescription:
      "Opponent misses 2 consecutive free throws in the 2nd half",
    triggerType: "consecutive_missed_ft",
    triggerValue: 1,
    venue: "home",
    claim: { nextDay: true, hour: 10, minute: 30, skipSunday: true },
    claimDeadline: "Claim in the Chick-fil-A app by 10:30 AM the next day",
    redemptionNote:
      "Reward appears in the Chick-fil-A app the morning after the game.",
    finePrint:
      "Valid at participating Greater Philadelphia Chick-fil-A locations only. If the game falls on a Saturday, the claim window moves to Monday.",
    sourceUrl: "https://www.nba.com/sixers/bricken-for-chicken",
    season: "2025-26",
    lastVerifiedAt: "2025-12-01",
  },
  {
    id: "rule_clippers_chicken_sandwich",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_clippers",
    restaurant: "Chick-fil-A",
    reward: "Free Original Chick-fil-A Chicken Sandwich",
    rewardImage: "chicken-sandwich",
    triggerDescription:
      "Visiting team misses 2 consecutive free throws in the 4th quarter",
    triggerType: "consecutive_missed_ft",
    triggerValue: 1,
    venue: "home",
    claim: { nextDay: true, hour: 10, minute: 30, skipSunday: true },
    claimDeadline:
      "Claim in the Chick-fil-A app before 10:30 AM the following day",
    redemptionNote:
      "Reward loads into the Chick-fil-A app for fans in the Greater Los Angeles area or in attendance at Intuit Dome.",
    finePrint:
      "Valid at participating Southern California Chick-fil-A locations. Closed Sundays.",
    sourceUrl: "https://www.cfasocal.com/",
    season: "2025-26",
    lastVerifiedAt: "2026-12-01",
  },
  {
    id: "rule_timberwolves_chicken",
    status: "active",
    seasonTypes: ["regular", "playoffs"],
    teamId: "nba_timberwolves",
    restaurant: "Chick-fil-A",
    reward: "Free Chick-fil-A Chicken Sandwich or 8-ct Nuggets",
    rewardImage: "chicken-sandwich",
    triggerDescription:
      "Visiting team misses 2 consecutive free throws in the 4th quarter or overtime",
    triggerType: "consecutive_missed_ft",
    triggerValue: 1,
    venue: "home",
    claim: { nextDay: true, hour: 10, minute: 30, skipSunday: true },
    claimDeadline:
      "Claim in the Chick-fil-A app by 10:30 AM the next day and redeem by 9:00 PM that same day",
    redemptionNote:
      "Open the Chick-fil-A app with location services enabled after the game to claim.",
    finePrint:
      "Valid at participating Twin Cities and St. Cloud, MN Chick-fil-A locations. Excludes preseason games.",
    sourceUrl:
      "https://www.dealsonmeals.app/deals/mn/chick-fil-a/free-chicken-timberwolves-missed-free-throws",
    season: "2026-27",
    lastVerifiedAt: "2026-12-01",
  },
  {
    id: "rule_hornets_nuggets",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_hornets",
    restaurant: "Chick-fil-A",
    reward: "Free 8-ct Chicken Nuggets",
    rewardImage: "nuggets",
    triggerDescription:
      "Visiting team misses 2 consecutive free throws in the 4th quarter (or Hornets record 9+ blocks)",
    triggerType: "consecutive_missed_ft",
    triggerValue: 1,
    venue: "home",
    claim: { nextDay: true, hour: 10, minute: 30, skipSunday: true },
    claimDeadline: "Claim in the Chick-fil-A app the day after the game",
    redemptionNote:
      "Digital coupon appears in the Chick-fil-A app for fans in the Charlotte market.",
    finePrint:
      "Valid at participating Charlotte-area Chick-fil-A restaurants. Closed Sundays.",
    sourceUrl: "https://www.dealsonmeals.app/restaurant/chick-fil-a",
    season: "2026-27",
    lastVerifiedAt: "2026-12-01",
  },
  {
    id: "rule_jazz_chicken_sandwich",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_jazz",
    restaurant: "Chick-fil-A",
    reward: "Free Chick-fil-A Chicken Sandwich",
    rewardImage: "chicken-sandwich",
    triggerDescription:
      "Opposing team misses 2 consecutive free throws in the 4th quarter",
    triggerType: "consecutive_missed_ft",
    triggerValue: 1,
    venue: "home",
    claim: { nextDay: true, hour: 10, minute: 30, skipSunday: true },
    claimDeadline:
      "Claim via the Chick-fil-A app following the qualifying game",
    redemptionNote:
      "Offer populates in the Chick-fil-A app for participating Utah locations.",
    finePrint:
      "Valid at participating Utah Chick-fil-A locations only. Closed Sundays.",
    sourceUrl: "https://www.dealsonmeals.app/restaurant/chick-fil-a",
    season: "2026-27",
    lastVerifiedAt: "2026-12-01",
  },
  {
    id: "rule_pacers_chicken_sandwich",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_pacers",
    restaurant: "Chick-fil-A",
    reward: "Free Chick-fil-A Chicken Sandwich",
    rewardImage: "chicken-sandwich",
    triggerDescription:
      "Opposing player misses 2 consecutive free throws in the 4th quarter",
    triggerType: "consecutive_missed_ft",
    triggerValue: 1,
    venue: "home",
    claim: { nextDay: true, hour: 10, minute: 30, skipSunday: true },
    claimDeadline: "Claim in the Chick-fil-A app by 10:30 AM the next day",
    redemptionNote:
      "Reward appears in the Chick-fil-A app for fans in the Greater Indianapolis area.",
    finePrint:
      "Valid at participating Central Indiana Chick-fil-A locations. If triggered on a Saturday, claim moves to Monday.",
    sourceUrl:
      "https://www.chick-fil-a.com/customer-support/events-and-promotions/market-level-giveaways/how-do-i-redeem-a-reward-for-a-free-menu-item-in-a-sports-game-promotion",
    season: "2025-26",
    lastVerifiedAt: "2026-02-21",
  },
  {
    id: "rule_hawks_fowl_shot",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_hawks",
    restaurant: "Chick-fil-A",
    reward: "Free Chick-fil-A Chicken Sandwich",
    rewardImage: "chicken-sandwich",
    triggerDescription:
      "Opposing player misses 2 consecutive free throws in the 4th quarter (Fowl Shot)",
    triggerType: "consecutive_missed_ft",
    triggerValue: 1,
    venue: "home",
    claim: { nextDay: true, hour: 10, minute: 30, skipSunday: true },
    claimDeadline: "Claim in the Chick-fil-A app the day after the game",
    redemptionNote:
      "Reward is unlocked via the Chick-fil-A app for fans in the Metro Atlanta market.",
    finePrint:
      "Valid at participating Metro Atlanta Chick-fil-A restaurants. Closed Sundays.",
    sourceUrl:
      "https://www.si.com/nba/hawks/onsi/news/atlanta-hawks-celebrate-opening-of-new-chick-fil-a-location-at-state-farm-arena-01jeny1pzh71",
    season: "2025-26",
    lastVerifiedAt: "2026-01-24",
  },
  {
    id: "rule_wizards_fowl_shot",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_wizards",
    restaurant: "Chick-fil-A",
    reward: "Free Chick-fil-A Chicken Sandwich",
    rewardImage: "chicken-sandwich",
    triggerDescription:
      "Opposing player misses 2 consecutive free throws in the 4th quarter (Fowl Shot)",
    triggerType: "consecutive_missed_ft",
    triggerValue: 1,
    venue: "home",
    claim: { nextDay: true, hour: 10, minute: 30, skipSunday: true },
    claimDeadline: "Claim in the Chick-fil-A app the morning after the game",
    redemptionNote:
      "Offer appears in the Chick-fil-A app for fans in the DMV area.",
    finePrint:
      "Valid at participating Washington, D.C., Maryland, and Northern Virginia Chick-fil-A locations. Closed Sundays.",
    sourceUrl:
      "https://www.chick-fil-a.com/customer-support/events-and-promotions/market-level-giveaways/how-do-i-redeem-a-reward-for-a-free-menu-item-in-a-sports-game-promotion",
    season: "2025-26",
    lastVerifiedAt: "2026-01-17",
  },
  {
    id: "rule_rockets_whataburger",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_rockets",
    restaurant: "Whataburger",
    reward: "Free Whataburger",
    rewardImage: "burger",
    triggerDescription:
      "Opposing team misses 2 consecutive free throws in the 4th quarter",
    triggerType: "consecutive_missed_ft",
    triggerValue: 1,
    venue: "home",
    claim: { nextDay: false, hour: 23, minute: 59, skipSunday: false },
    claimDeadline:
      "Open the Whataburger app with location services enabled during or immediately after the 4th quarter",
    redemptionNote:
      "Offer appears in the Rewards/Offers tab of the Whataburger app for fans in attendance or in the Houston area.",
    finePrint:
      "Valid at participating Greater Houston Whataburger locations. Limit one per account.",
    sourceUrl:
      "https://www.reddit.com/r/nba/comments/1qffo1j/many_nba_arenas_have_a_promo_where_if_an_oponent/",
    season: "2025-26",
    lastVerifiedAt: "2026-01-17",
  },
  {
    id: "rule_lakers_tacos",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_lakers",
    restaurant: "Jack in the Box",
    reward: "2 Free Tacos (with any drink purchase)",
    rewardImage: "taco",
    triggerDescription: "Lakers win any regular-season game (home or away)",
    triggerType: "win",
    triggerValue: 1,
    venue: "any",
    claim: { nextDay: true, hour: 23, minute: 59, skipSunday: false },
    claimDeadline:
      "Redeem the day after a Lakers win in the Jack in the Box app or online",
    redemptionNote:
      "Enter promo code LETSGOLAKERS in the Jack App or on online orders the day after a win.",
    finePrint:
      "Requires the purchase of any drink from the app's Drinks category. Valid at participating Los Angeles-area restaurants while supplies last.",
    sourceUrl: "https://mealsteals.co/deals/lakers/",
    season: "2026-27",
    lastVerifiedAt: "2026-11-29",
  },
  {
    id: "rule_cavaliers_cavalanche_frosty",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_cavaliers",
    restaurant: "Wendy's",
    reward: "Free Small Frosty",
    rewardImage: "frosty",
    triggerDescription:
      "Cavaliers trigger a 'Cavalanche' (10-0 unanswered scoring run)",
    triggerType: "scoring_run",
    triggerValue: 10,
    venue: "home",
    claim: { nextDay: true, hour: 23, minute: 59, skipSunday: false },
    claimDeadline:
      "Claim in the Wendy's or Cavaliers app the day after the game",
    redemptionNote:
      "Offer unlocks in the Wendy's app for Northeast Ohio fans when a Cavalanche occurs.",
    finePrint:
      "Valid at participating Cleveland/Northeast Ohio Wendy's locations only.",
    sourceUrl:
      "https://www.cleveland13news.com/story/cleveland-cavaliers-and-wendy-s-team-up-to-give-away-free-frostys-during-cavalanche-scoring-surges",
    season: "2025-26",
    lastVerifiedAt: "2025-12-04",
  },
  {
    id: "rule_bucks_frosty",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_bucks",
    restaurant: "Wendy's",
    reward: "Free Small Frosty",
    rewardImage: "frosty",
    triggerDescription: "Milwaukee Bucks win a game",
    triggerType: "win",
    triggerValue: 1,
    venue: "home",
    claim: { nextDay: true, hour: 23, minute: 59, skipSunday: false },
    claimDeadline:
      "Redeem the day after a Bucks win at participating Wisconsin Wendy's locations",
    redemptionNote:
      "Claim via the Wendy's app or mention the 'Bucks Win, You Win' offer at participating locations.",
    finePrint:
      "No purchase necessary. Valid at participating Wisconsin Wendy's locations only.",
    sourceUrl: "https://www.wendys.com/bucks-win-you-win-old",
    season: "2025-26",
    lastVerifiedAt: "2025-12-01",
  },
  {
    id: "rule_raptors_antojitos",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_raptors",
    restaurant: "Montana's BBQ & Bar",
    reward: "Free Order of Antojitos (with beverage purchase)",
    rewardImage: "antojitos",
    triggerDescription: "Raptors make 5 or more free throws in the 4th quarter",
    triggerType: "quarter_made_ft",
    triggerValue: 5,
    venue: "any",
    claim: { nextDay: true, hour: 23, minute: 59, skipSunday: false },
    claimDeadline:
      "Redeem within 48 hours starting the day after the regular-season game",
    redemptionNote:
      "Register your email on the Raptors Free Throw Feast page to receive the digital voucher.",
    finePrint:
      "Dine-in only with the purchase of a beverage at participating Canadian Montana's locations. Limit one per guest.",
    sourceUrl: "https://www.montanas.ca/en/partnerships/raptors.html",
    season: "2025-26",
    lastVerifiedAt: "2025-12-01",
  },
  {
    id: "rule_kings_taco_bell",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_kings",
    restaurant: "Taco Bell",
    reward: "Free Taco",
    rewardImage: "taco",
    triggerDescription:
      "Sacramento Kings make 10 or more 3-pointers during a home game",
    triggerType: "three_pointers",
    triggerValue: 10,
    venue: "home",
    claim: { nextDay: true, hour: 23, minute: 59, skipSunday: false },
    claimDeadline: "Redeem the day after the game",
    redemptionNote:
      "Available to fans in the Sacramento area via the Taco Bell app or participating locations.",
    finePrint:
      "Valid at participating Sacramento-area Taco Bell locations (including Downtown K Street).",
    sourceUrl:
      "https://sactownsports.com/nba/sacramento-kings-partnership-local-chick-fil-a-restaurants",
    season: "2025-26",
    lastVerifiedAt: "2025-12-01",
  },
  {
    id: "rule_pistons_mcnuggets",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_pistons",
    restaurant: "McDonald's",
    reward: "Free 6-pc Chicken McNuggets",
    rewardImage: "nuggets",
    triggerDescription: "Detroit Pistons record 6 or more dunks in a game",
    triggerType: "team_dunks",
    triggerValue: 6,
    venue: "home",
    claim: { nextDay: true, hour: 23, minute: 59, skipSunday: false },
    claimDeadline: "Claim in the McDonald's app the day after the game",
    redemptionNote:
      "Offer appears in the Deals tab of the McDonald's app for Michigan users.",
    finePrint: "Valid at participating Michigan McDonald's locations only.",
    sourceUrl:
      "https://www.reddit.com/r/nba/comments/1qffo1j/many_nba_arenas_have_a_promo_where_if_an_oponent/",
    season: "2025-26",
    lastVerifiedAt: "2026-01-17",
  },
  {
    id: "rule_spurs_taco_palenque",
    status: "active",
    seasonTypes: ["playoffs"],
    teamId: "nba_spurs",
    restaurant: "Taco Palenque",
    reward: "Free Breakfast Taco",
    rewardImage: "breakfast-taco",
    triggerDescription: "San Antonio Spurs win a playoff game",
    triggerType: "win",
    triggerValue: 1,
    venue: "any",
    claim: { nextDay: true, hour: 9, minute: 0, skipSunday: false },
    claimDeadline:
      "Redeem between 6:00 AM and 9:00 AM the morning after a Spurs playoff win",
    redemptionNote:
      "Use promo code SPURSWIN in the Taco Palenque app or present it in-restaurant.",
    finePrint:
      "Valid at all Taco Palenque locations from 6:00 AM to 9:00 AM the day after a playoff victory.",
    sourceUrl:
      "https://www.nba.com/spurs/news/san-antonio-spurs-and-taco-palenque-to-give-away-free-tacos-after-every-team-win",
    season: "2025-26",
    lastVerifiedAt: "2026-06-09",
  },
  {
    id: "rule_bulls_hotdog",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_bulls",
    restaurant: "Portillo's",
    reward: "Free Regular Chicago-Style Hot Dog or Garden Dog",
    triggerDescription:
      "Opposing player misses 2 consecutive free throws in the 4th quarter",
    triggerType: "consecutive_missed_ft",
    triggerValue: 1,
    venue: "home",
    claim: { nextDay: false, hour: 23, minute: 59, skipSunday: false },
    claimDeadline:
      "Redeem within 48 hours after the end of the qualifying home game",
    redemptionNote:
      "Register via the Bulls Fourth Quarter Franks promo link/QR code to receive a 7-digit code for the Portillo's app or in-store checkout.",
    finePrint:
      "Valid at participating Portillo's locations in Illinois plus Merrillville and Schererville, IN. Excludes jumbo dogs, add-ons, and third-party delivery. Limit one per customer.",
    sourceUrl: "https://www.portillos.com/about/fourth-quarter-franks/",
    season: "2026-27",
    lastVerifiedAt: "2026-12-02",
  },
  {
    id: "rule_magic_nuggets",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_magic",
    restaurant: "Chick-fil-A",
    reward: "Free 8-ct Chicken Nuggets",
    triggerDescription:
      "Opposing player misses 2 consecutive free throws in the 2nd half",
    triggerType: "consecutive_missed_ft",
    triggerValue: 1,
    venue: "home",
    claim: { nextDay: true, hour: 10, minute: 30, skipSunday: true },
    claimDeadline: "Claim in the Chick-fil-A app by 10:30 AM the next day",
    redemptionNote:
      "Offer appears in the Chick-fil-A app with location services enabled in the Greater Orlando market.",
    finePrint:
      "Valid at participating Central Florida Chick-fil-A locations only. Closed Sundays.",
    sourceUrl: "https://www.nba.com/magic/partner-promotions",
    season: "2026-27",
    lastVerifiedAt: "2026-12-02",
  },
  {
    id: "rule_kings_mountain_mikes",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_kings",
    restaurant: "Mountain Mike's Pizza",
    reward:
      "Free 6-inch Mini 1-Topping Pizza (with 20oz bottled beverage purchase)",
    triggerDescription:
      "Opposing player misses 2 consecutive free throws during a home game",
    triggerType: "consecutive_missed_ft",
    triggerValue: 1,
    venue: "home",
    claim: { nextDay: true, hour: 23, minute: 59, skipSunday: false },
    claimDeadline:
      "Redeem via the Mountain Rewards app the day after a qualifying game",
    redemptionNote:
      "Enter the promo code in the Mountain Rewards app to add the free mini pizza reward.",
    finePrint:
      "Requires purchase of a 20oz bottled beverage. Valid at participating Sacramento-area Mountain Mike's Pizza locations.",
    sourceUrl:
      "https://www.dealsonmeals.app/deals/ca/mountain-mikes-pizza/free-mini-pizza-kings-miss-twice-challenge",
    season: "2026-27",
    lastVerifiedAt: "2026-12-02",
  },
  {
    id: "rule_blazers_mcnuggets",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_blazers",
    restaurant: "McDonald's",
    reward: "Free 6-pc Chicken McNuggets",
    triggerDescription:
      "Portland Trail Blazers score 100 or more points in a game",
    triggerType: "score_threshold",
    triggerValue: 100,
    venue: "any",
    claim: { nextDay: true, hour: 23, minute: 59, skipSunday: false },
    claimDeadline: "Claim in the McDonald's app the day after the game",
    redemptionNote:
      "Offer populates in the Deals tab of the McDonald's app for participating Oregon and SW Washington locations.",
    finePrint:
      "Valid at participating Portland-area McDonald's locations only. Franchise terms and minimum purchase rules may vary.",
    sourceUrl: "https://www.dealsonmeals.app/sports-deals",
    season: "2026-27",
    lastVerifiedAt: "2026-12-02",
  },
  {
    id: "rule_heat_chickfila",
    status: "active",
    seasonTypes: ["regular"],
    teamId: "nba_heat",
    restaurant: "Chick-fil-A",
    reward: "Free Original Chick-fil-A Chicken Sandwich",
    triggerDescription:
      "Opposing player misses 2 consecutive free throws in the 2nd half (select home games)",
    triggerType: "consecutive_missed_ft",
    triggerValue: 1,
    venue: "home",
    claim: { nextDay: true, hour: 10, minute: 30, skipSunday: true },
    claimDeadline:
      "Claim in the Chick-fil-A app the day after a qualifying select home game",
    redemptionNote:
      "Open the Chick-fil-A app in South Florida the following morning to claim.",
    finePrint:
      "Applies only to designated promotional home dates at Kaseya Center. Valid at participating South Florida Chick-fil-A locations. Closed Sundays.",
    sourceUrl:
      "https://www.thefamemag.com/article/chick-fil-a-south-florida-brings-game-day-perks-to-miami-heat-fans",
    season: "2026-27",
    lastVerifiedAt: "2026-12-02",
  },
];
