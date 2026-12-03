import { NBA_PROMOS } from "./promos/nba-promos";
import { NFL_PROMOS } from "./promos/nfl-promos";
import { NBA_TEAMS } from "./teams/nba-teams";
import { NFL_TEAMS } from "./teams/nfl-teams";

// export type { CatalogPromoRule } from "./types";

export const TEAM_SEED = [...NBA_TEAMS, ...NFL_TEAMS];

// npm run catalog:publish -- --project fanbites --apply
export const PROMO_RULE_CATALOG = [...NBA_PROMOS, ...NFL_PROMOS];
