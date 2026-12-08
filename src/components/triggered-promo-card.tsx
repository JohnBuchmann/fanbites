import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { Text, View } from "react-native";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { CountdownBadge } from "@/components/countdown-badge";
import { RestaurantPill } from "@/components/restaurant-pill";
import { RewardImage } from "@/components/reward-image";
import { claimLabels, claimPromo } from "@/lib/claim";
import type { PromoRule, Team, TriggeredPromo } from "@/lib/types";
import { useAppStore } from "@/store/app-store";

export function TriggeredPromoCard({
  trigger,
  rule,
  team,
}: {
  trigger: TriggeredPromo;
  rule?: PromoRule;
  team?: Team;
}) {
  const claimed = useAppStore((s) => s.claimedPromoIds.includes(trigger.id));

  if (!team || !rule) return null;

  const claimMethod = rule.claimMethod ?? "app";

  return (
    <Card size="none" onPress={() => router.push(`/promo/${trigger.id}`)}>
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
        </View>
      </View>

      <View className="flex-row flex-wrap items-center justify-between border-t border-white/10 px-0 py-3 mt-2">
        <CountdownBadge claimBy={trigger.claimBy} />
        {claimed ? (
          <View className="max-w-full flex-row items-center gap-2 rounded-full bg-success/15 px-5 py-2">
            <Ionicons name="checkmark-outline" size={18} color="#34D399" accessible={false} />
            <Text className="text-sm font-bold text-success">Claimed</Text>
          </View>
        ) : (
          <Button
            title={claimLabels[claimMethod]}
            className="max-w-full mr-4"
            variant="white"
            size="sm"
            onPress={() => claimPromo(trigger, rule)}
          />
        )}
      </View>
    </Card>
  );
}
