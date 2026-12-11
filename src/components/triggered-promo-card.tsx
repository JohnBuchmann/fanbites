import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { Text, View } from "react-native";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ClaimByText } from "@/components/claim-by-text";
import { RestaurantPill } from "@/components/restaurant-pill";
import { claimLabels, claimPromo } from "@/lib/claim";
import { colors } from "@/lib/colors";
import { parseRewardText } from "@/lib/parse-reward-text";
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
  const { title, subtitle } = parseRewardText(rule.reward);

  return (
    <Card
      size="none"
      className={
        claimed ? "border border-border" : "border-2 border-primary/75"
      }
      onPress={() => router.push(`/promo/${trigger.id}`)}
    >
      <View className="flex-row gap-4 p-4 pb-3">
        <View className="min-w-0 flex-1">
          <View className="mb-2">
            <RestaurantPill restaurant={rule.restaurant} />
          </View>
          <Text
            className="font-poster uppercase tracking-tight text-xl text-white"
            adjustsFontSizeToFit
          >
            {title}
          </Text>
          {!!subtitle && (
            <Text className=" text-base leading-6 text-muted">{subtitle}</Text>
          )}
          <View className="mt-2 flex-row items-center">
            {/* <TeamBadge team={team} size={32} /> */}
            <Text className="flex-1 text-sm text-white" numberOfLines={2}>
              {team.name} • {rule.triggerDescription}
            </Text>
          </View>
        </View>
        {/* <View>
          <RewardImage imageKey={rule.rewardImage} />
        </View> */}
      </View>

      <View
        className={`flex-row flex-wrap items-center border-t border-border px-4 py-3 ${claimed ? "justify-end" : "justify-between"}`}
      >
        {!claimed && <ClaimByText claimBy={trigger.claimBy} />}
        {claimed ? (
          <View className="max-w-full flex-row items-center gap-2 rounded-full bg-success/15 px-5 py-2">
            <Ionicons
              name="checkmark-outline"
              size={18}
              color={colors.success}
              accessible={false}
            />
            <Text className="text-sm font-bold text-success">Claimed</Text>
          </View>
        ) : (
          <Button
            title={claimLabels[claimMethod]}
            variant="primary"
            size="sm"
            onPress={() => claimPromo(trigger, rule)}
          />
        )}
      </View>
    </Card>
  );
}
