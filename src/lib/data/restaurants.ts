import type { RestaurantBrand, RestaurantLink } from "@/lib/types";

export const RESTAURANT_BRANDS: RestaurantBrand[] = [
  {
    restaurant: "Al's Pizza",
    colors: { primary: "#C8102E", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Alpaca",
    colors: { primary: "#F2A900", foreground: "#121212" },
  },
  {
    restaurant: "Arby's",
    colors: { primary: "#D2232A", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Bojangles",
    colors: { primary: "#F47B20", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Buffalo Wild Wings",
    colors: { primary: "#FFC600", foreground: "#121212" },
  },
  {
    restaurant: "Caribou Coffee",
    colors: { primary: "#6B2C1A", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Carl's Jr.",
    colors: { primary: "#FFC20E", foreground: "#121212" },
  },
  {
    restaurant: "Chick-fil-A",
    colors: { primary: "#E51636", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Culver's",
    colors: { primary: "#005DAA", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Dunkin'",
    colors: { primary: "#F58220", foreground: "#121212" },
  },
  {
    restaurant: "Eat'n Park",
    colors: { primary: "#E31837", foreground: "#FFFFFF" },
  },
  {
    restaurant: "El Torito",
    colors: { primary: "#C8102E", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Firehouse Subs",
    colors: { primary: "#C8102E", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Freebirds World Burrito",
    colors: { primary: "#E4002B", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Gabriel Pizza",
    colors: { primary: "#D71920", foreground: "#FFFFFF" },
  },
  {
    restaurant: "GetGo",
    colors: { primary: "#E31837", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Han-Dee Hugo's",
    colors: { primary: "#D2232A", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Jack in the Box",
    colors: { primary: "#D02E2E", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Jet's Pizza",
    colors: { primary: "#E31837", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Krispy Kreme",
    colors: { primary: "#00754A", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Kroger",
    colors: { primary: "#0067A0", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Little Caesars",
    colors: { primary: "#F26722", foreground: "#FFFFFF" },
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
    restaurant: "Mountain Mike's Pizza",
    colors: { primary: "#C8102E", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Native Grill & Wings",
    colors: { primary: "#B22234", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Panda Express",
    colors: { primary: "#B5121B", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Papa Johns",
    colors: { primary: "#00704A", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Penn Station",
    colors: { primary: "#C8102E", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Philly Pretzel Factory",
    colors: { primary: "#E2231A", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Pizza Hut",
    colors: { primary: "#EE3124", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Pizza Pizza",
    colors: { primary: "#F37021", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Pollo Tropical",
    colors: { primary: "#00A94F", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Portillo's",
    colors: { primary: "#C8102E", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Roosters",
    colors: { primary: "#D71920", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Savvy Sliders",
    colors: { primary: "#E31837", foreground: "#FFFFFF" },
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
    restaurant: "Taco Bueno",
    colors: { primary: "#E4002B", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Taco Palenque",
    colors: { primary: "#E1251B", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Tim Hortons",
    colors: { primary: "#C8102E", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Uber Eats",
    colors: { primary: "#06C167", foreground: "#121212" },
  },
  {
    restaurant: "Wendy's",
    colors: { primary: "#E2213A", foreground: "#FFFFFF" },
  },
  {
    restaurant: "Whataburger",
    colors: { primary: "#FF7A00", foreground: "#121212" },
  },
];

const appStore = (id: string) => `https://apps.apple.com/app/id${id}`;
const playStore = (pkg: string) =>
  `https://play.google.com/store/apps/details?id=${pkg}`;

export const RESTAURANT_LINKS: RestaurantLink[] = [
  {
    restaurant: "Alpaca",
    appStoreUrl: appStore("1610914764"),
    playStoreUrl: playStore("com.como.prod911920220111"),
  },
  {
    restaurant: "Arby's",
    appStoreUrl: appStore("1348507359"),
    playStoreUrl: playStore("com.arbys.android.arbysapp"),
  },
  {
    restaurant: "Bojangles",
    appStoreUrl: appStore("1564685788"),
    playStoreUrl: playStore("org.pleinair.bojanglesmobile"),
  },
  {
    restaurant: "Buffalo Wild Wings",
    appStoreUrl: appStore("1031364004"),
    playStoreUrl: playStore("com.buffalowildwings.blazinrewards"),
  },
  {
    restaurant: "Caribou Coffee",
    appStoreUrl: appStore("971358255"),
    playStoreUrl: playStore("com.caribou.caribouapp"),
  },
  {
    restaurant: "Carl's Jr.",
    appStoreUrl: appStore("1577790958"),
    playStoreUrl: playStore("com.carlsjr.ordering"),
  },
  {
    restaurant: "Chick-fil-A",
    appScheme: "cfamobile://",
    appStoreUrl: appStore("488818252"),
    playStoreUrl: playStore("com.chickfila.cfaflagship"),
  },
  {
    restaurant: "Culver's",
    appScheme: "culvers://",
    appStoreUrl: appStore("6450863099"),
    playStoreUrl: playStore("com.culvers.mobile"),
  },
  {
    restaurant: "Dunkin'",
    appScheme: "dunkin://",
    appStoreUrl: appStore("1056813463"),
    playStoreUrl: playStore("com.dunkinbrands.otgo"),
  },
  {
    restaurant: "Eat'n Park",
    appStoreUrl: appStore("899600169"),
    playStoreUrl: playStore("com.newtonmobile.eatnpark"),
  },
  {
    restaurant: "El Torito",
    appStoreUrl: appStore("6746215641"),
    playStoreUrl: playStore("com.paytronix.client.android.app.eltoritoxrg"),
  },
  {
    restaurant: "Firehouse Subs",
    appStoreUrl: appStore("894658475"),
    playStoreUrl: playStore("com.ak.app.firehouse.activity"),
  },
  {
    restaurant: "Freebirds World Burrito",
    appStoreUrl: appStore("1079328303"),
    playStoreUrl: playStore("com.punchh.freebirds"),
  },
  {
    restaurant: "Gabriel Pizza",
    appStoreUrl: appStore("1459990957"),
    playStoreUrl: playStore("com.gabrielpizza.app"),
  },
  {
    restaurant: "GetGo",
    appStoreUrl: appStore("1276317416"),
    playStoreUrl: playStore("com.gianteagle.apps.perksapp"),
  },
  {
    restaurant: "Han-Dee Hugo's",
    appStoreUrl: appStore("6477238552"),
    playStoreUrl: playStore("com.rovertown.handeehugo"),
  },
  {
    restaurant: "Jack in the Box",
    appStoreUrl: appStore("1283768751"),
    playStoreUrl: playStore("com.jackintheboxinc.JackMobileApp"),
  },
  {
    restaurant: "Jet's Pizza",
    appStoreUrl: appStore("1207435757"),
    playStoreUrl: playStore("com.jetspizza.ordering"),
  },
  {
    restaurant: "Krispy Kreme",
    appStoreUrl: appStore("482752836"),
    playStoreUrl: playStore("com.krispykreme.HotLights"),
  },
  {
    restaurant: "Kroger",
    appStoreUrl: appStore("403901186"),
    playStoreUrl: playStore("com.kroger.mobile"),
  },
  {
    restaurant: "Little Caesars",
    appStoreUrl: appStore("992600579"),
    playStoreUrl: playStore("com.littlecaesars"),
  },
  {
    restaurant: "McDonald's",
    appScheme: "mcdonalds://",
    appStoreUrl: appStore("922103212"),
    playStoreUrl: playStore("com.mcdonalds.app"),
  },
  {
    restaurant: "Montana's BBQ & Bar",
    appStoreUrl: appStore("1297293514"),
    playStoreUrl: playStore("com.cara.montanas"),
  },
  {
    restaurant: "Mountain Mike's Pizza",
    appStoreUrl: appStore("1170218268"),
    playStoreUrl: playStore("com.conceptaquisitions.mountainmikes"),
  },
  {
    restaurant: "Native Grill & Wings",
    appStoreUrl: appStore("972069593"),
    playStoreUrl:
      "https://play.google.com/store/search?q=Native%20Grill%20and%20Wings&c=apps",
  },
  {
    restaurant: "Papa Johns",
    appStoreUrl: appStore("407517450"),
    playStoreUrl: playStore("com.papajohns.android"),
  },
  {
    restaurant: "Penn Station",
    appStoreUrl: appStore("6744173250"),
    playStoreUrl: playStore("com.cm.pennstationapp"),
  },
  {
    restaurant: "Philly Pretzel Factory",
    appStoreUrl: appStore("1185574639"),
    playStoreUrl: playStore("com.ce.android.brand.pretzelfactoryapp"),
  },
  {
    restaurant: "Pizza Hut",
    appStoreUrl: appStore("321560858"),
    playStoreUrl: playStore("com.yum.pizzahut"),
  },
  {
    restaurant: "Pizza Pizza",
    appStoreUrl: appStore("425026119"),
    playStoreUrl: playStore("com.pizzapizza.production"),
  },
  {
    restaurant: "Portillo's",
    appStoreUrl: appStore("1122104646"),
    playStoreUrl: playStore("com.olo.portillos"),
  },
  {
    restaurant: "Savvy Sliders",
    appStoreUrl: appStore("1611154334"),
    playStoreUrl: playStore("savvysliders.appfront.ai"),
  },
  {
    restaurant: "Taco Bell",
    appScheme: "tacobell://",
    appStoreUrl: appStore("497387361"),
    playStoreUrl: playStore("com.tacobell.ordering"),
  },
  {
    restaurant: "Taco Bueno",
    appStoreUrl: appStore("6754853675"),
    playStoreUrl: playStore("com.thanx.tacobueno"),
  },
  {
    restaurant: "Taco Palenque",
    appStoreUrl: appStore("1593418589"),
    playStoreUrl: playStore("com.tacopalenque.app"),
  },
  {
    restaurant: "Tim Hortons",
    appStoreUrl: appStore("1143883086"),
    playStoreUrl: playStore("digital.rbi.timhortons"),
  },
  {
    restaurant: "Uber Eats",
    appStoreUrl: appStore("1058959277"),
    playStoreUrl: playStore("com.ubercab.eats"),
  },
  {
    restaurant: "Wendy's",
    appScheme: "wendys://",
    appStoreUrl: appStore("540518599"),
    playStoreUrl: playStore("com.wendys.nutritiontool"),
  },
  {
    restaurant: "Whataburger",
    appStoreUrl: appStore("1141643627"),
    playStoreUrl: playStore("wb.mobile.cx.client.droid"),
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
