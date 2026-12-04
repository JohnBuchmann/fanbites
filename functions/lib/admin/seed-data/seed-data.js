"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PROMO_RULE_CATALOG = exports.TEAM_SEED = void 0;
const nba_promos_1 = require("./promos/nba-promos");
const nfl_promos_1 = require("./promos/nfl-promos");
const nhl_promos_1 = require("./promos/nhl-promos");
const nba_teams_1 = require("./teams/nba-teams");
const nfl_teams_1 = require("./teams/nfl-teams");
const nhl_teams_1 = require("./teams/nhl-teams");
// export type { CatalogPromoRule } from "./types";
exports.TEAM_SEED = [...nba_teams_1.NBA_TEAMS, ...nfl_teams_1.NFL_TEAMS, ...nhl_teams_1.NHL_TEAMS];
// npm run catalog:publish -- --project fanbites --apply
exports.PROMO_RULE_CATALOG = [...nba_promos_1.NBA_PROMOS, ...nfl_promos_1.NFL_PROMOS, ...nhl_promos_1.NHL_PROMOS];
