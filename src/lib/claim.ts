import { router } from "expo-router";
import type { AppStateStatus, EventSubscription } from "react-native";
import { Alert, AppState, Linking, Platform } from "react-native";

import { getRestaurantLink } from "@/lib/data/restaurants";
import type { PromoRule, TriggeredPromo } from "@/lib/types";
import { useAppStore } from "@/store/app-store";

export const claimLabels = {
  app: "Claim",
  "in-store": "How to claim",
  online: "Claim online",
  text: "Text to claim",
} as const;

async function openRestaurantApp(restaurant: string): Promise<boolean> {
  const link = getRestaurantLink(restaurant);
  if (!link) return false;
  const storeUrl = Platform.OS === "ios" ? link.appStoreUrl : link.playStoreUrl;
  try {
    await Linking.openURL(link.appScheme ?? storeUrl);
    return true;
  } catch {
    try {
      await Linking.openURL(storeUrl);
      return true;
    } catch {
      return false;
    }
  }
}

let pendingSubscription: EventSubscription | null = null;

// Prompt the user to confirm they claimed the deal when the app returns to the foreground
function promptOnReturn(trigger: TriggeredPromo, rule: PromoRule) {
  pendingSubscription?.remove();

  pendingSubscription = AppState.addEventListener(
    "change",
    (state: AppStateStatus) => {
      if (state !== "active") return; // only when it's active do we Alert (app went from background to foreground)
      pendingSubscription?.remove();
      pendingSubscription = null;
      Alert.alert("Did you claim it?", `Did you claim your ${rule.reward}?`, [
        { text: "Not yet", style: "cancel" },
        {
          text: "Yes, claimed",
          onPress: () => useAppStore.getState().markClaimed(trigger.id),
        },
      ]);
    },
  );
}

// Check if there's a valid claim destination for the rule
// e.g. if the claim method is "app" but there's no restaurant link, return false
export function hasClaimDestination(rule: PromoRule): boolean {
  const claimMethod = rule.claimMethod ?? "app";
  if (claimMethod === "app" && getRestaurantLink(rule.restaurant)) return true;
  return claimMethod !== "in-store" && !!rule.claimUrl;
}

export async function claimPromo(
  trigger: TriggeredPromo,
  rule: PromoRule,
  { fallbackToDetail = true }: { fallbackToDetail?: boolean } = {},
): Promise<void> {
  const claimMethod = rule.claimMethod ?? "app";

  if (claimMethod === "app" && (await openRestaurantApp(rule.restaurant))) {
    promptOnReturn(trigger, rule);
    return;
  }
  if (claimMethod !== "in-store" && rule.claimUrl) {
    try {
      await Linking.openURL(rule.claimUrl);
      promptOnReturn(trigger, rule);
      return;
    } catch {
      // fall through to the detail screen
    }
  }
  if (fallbackToDetail) router.push(`/promo/${trigger.id}`);
}
