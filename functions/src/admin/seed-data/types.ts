import type { PromoRule } from "../../types";

export type CatalogPromoRule = PromoRule & {
  sourceUrl?: string;
  season?: string;
  lastVerifiedAt?: string;
};
