import type { RestaurantBrand, RestaurantLink } from "@/lib/types";

export const RESTAURANT_BRANDS: RestaurantBrand[] = [
  {
    restaurant: "Chick-fil-A",
    colors: { primary: "#E51636", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Jack in the Box",
    colors: { primary: "#D02E2E", foreground: "#FFFFFF" },
  },
  {
    restaurant: "McDonald's",
    colors: { primary: "#FFC72C", foreground: "#121212" },
  },
  {
    restaurant: "Montana's BBQ & Bar",
    colors: { primary: "#8B1E2D", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Panda Express",
    colors: { primary: "#B5121B", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Pollo Tropical",
    colors: { primary: "#00A94F", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Shake Shack",
    colors: { primary: "#174F45", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Taco Bell",
    colors: { primary: "#702082", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Taco Palenque",
    colors: { primary: "#E1251B", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Whataburger",
    colors: { primary: "#FF7A00", foreground: "#121212" },
  },
  {
    restaurant: "Wendy's",
    colors: { primary: "#E2213A", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Dunkin'",
    colors: { primary: "#F58220", foreground: "#121212" },
  },
];

export const RESTAURANT_LINKS: RestaurantLink[] = [
  {
    restaurant: "Chick-fil-A",
    appScheme: "cfamobile://",
    appStoreUrl: "https://apps.apple.com/app/chick-fil-a/id488818252",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.chickfila.cfaflagship",
  },
  {
    restaurant: "McDonald's",
    appScheme: "mcdonalds://",
    appStoreUrl: "https://apps.apple.com/app/mcdonalds/id922103212",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.mcdonalds.app",
  },
  {
    restaurant: "Dunkin'",
    appScheme: "dunkin://",
    appStoreUrl: "https://apps.apple.com/app/dunkin/id1056813463",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.dunkinbrands.otgo",
  },
  {
    restaurant: "Taco Bell",
    appScheme: "tacobell://",
    appStoreUrl: "https://apps.apple.com/app/taco-bell/id497387361",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.tacobell.ordering",
  },
  {
    restaurant: "Wendy's",
    appScheme: "wendys://",
    appStoreUrl: "https://apps.apple.com/app/wendys/id540518599",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.wendys.nutrition-tool",
  },
  {
    restaurant: "Culver's",
    appScheme: "culvers://",
    appStoreUrl: "https://apps.apple.com/app/culvers/id1438400000",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.culvers.ordering",
  },
];

export function getRestaurantBrand(
  restaurant: string,
): RestaurantBrand | undefined {
  return RESTAURANT_BRANDS.find((r) => r.restaurant === restaurant);
}

export function getRestaurantLink(
  restaurant: string,
): RestaurantLink | undefined {
  return RESTAURANT_LINKS.find((r) => r.restaurant === restaurant);
}
