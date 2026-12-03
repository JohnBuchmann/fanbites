import { router } from "expo-router";
import { Linking, Platform, Pressable, Text, View } from "react-native";

import { Card } from "@/components/card";
import { CountdownBadge } from "@/components/countdown-badge";
import { LeagueBadge } from "@/components/league-badge";
import { RestaurantPill } from "@/components/restaurant-pill";
import { RewardImage } from "@/components/reward-image";
import { getRestaurantLink } from "@/lib/data/restaurants";
import type { PromoRule, Team, TriggeredPromo } from "@/lib/types";
import { useAppStore } from "@/store/app-store";

async function openRestaurantApp(restaurant: string): Promise<boolean> {
  const link = getRestaurantLink(restaurant);
  if (!link) return false;
  const storeUrl = Platform.OS === "ios" ? link.appStoreUrl : link.playStoreUrl;
  try {
    const supported = await Linking.canOpenURL(link.appScheme);
    await Linking.openURL(supported ? link.appScheme : storeUrl);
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

export function TriggeredPromoCard({
  trigger,
  rule,
  team,
}: {
  trigger: TriggeredPromo;
  rule?: PromoRule;
  team?: Team;
}) {
  const markClaimed = useAppStore((s) => s.markClaimed);
  const claimed = useAppStore((s) => s.claimedDealIds.includes(trigger.id));

  if (!team || !rule) return null;

  const claimMethod = rule.claimMethod ?? "app";
  const labels = {
    app: "Claim",
    "in-store": "How to claim",
    online: "Claim online",
    text: "Text to claim",
  } as const;

  const claim = async () => {
    if (claimMethod === "app" && (await openRestaurantApp(rule.restaurant))) {
      markClaimed(trigger.id);
      return;
    }
    if (claimMethod !== "in-store" && rule.claimUrl) {
      try {
        await Linking.openURL(rule.claimUrl);
        markClaimed(trigger.id);
        return;
      } catch {
        // fall through to the detail screen
      }
    }
    router.push(`/deal/${trigger.id}`);
  };

  return (
    <Card size="none" onPress={() => router.push(`/deal/${trigger.id}`)}>
      <View className="flex-row gap-4 p-4 pb-3">
        <View className="min-w-0 flex-1">
          <View className="mb-2">
            <RestaurantPill restaurant={rule.restaurant} />
          </View>
          <Text
            className="text-xl font-bold text-white"
            // numberOfLines={1}
            adjustsFontSizeToFit
          >
            {rule.reward}
          </Text>
          <Text className="mt-1 text-sm text-muted" numberOfLines={2}>
            {team.name} • {rule.triggerDescription}
          </Text>
        </View>
        <View>
          <RewardImage imageKey={rule.rewardImage} />
          <LeagueBadge
            league={team.league}
            size={28}
            className="absolute -right-1 -top-1"
          />
        </View>
      </View>

      <View className="flex-row items-center justify-between border-t border-border px-4 py-3">
        <CountdownBadge claimBy={trigger.claimBy} plain />
        {claimed ? (
          <View className="rounded-full bg-success/15 px-5 py-2">
            <Text className="text-sm font-bold text-success">Claimed</Text>
          </View>
        ) : (
          <Pressable
            onPress={claim}
            className="rounded-full bg-white px-5 py-2"
          >
            <Text className="text-sm font-bold text-black">
              {labels[claimMethod]}
            </Text>
          </Pressable>
        )}
      </View>
    </Card>
  );
}
