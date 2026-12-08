import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { CountdownBadge } from "@/components/countdown-badge";
import { IconDetailRow } from "@/components/icon-detail-row";
import { PromoReportModal } from "@/components/promo-report-modal";
import { ReportProblemButton } from "@/components/report-problem-button";
import { RewardCard } from "@/components/reward-card";
import { TeamHeader } from "@/components/team-header";
import { usePromoRuleById } from "@/hooks/use-promo-rules";
import { useTeamById } from "@/hooks/use-teams";
import { useTriggeredPromoById } from "@/hooks/use-triggered-promos";
import { claimLabels, claimPromo, hasClaimDestination } from "@/lib/claim";
import { parseRewardText } from "@/lib/parse-reward-text";
import { useAppStore } from "@/store/app-store";

export default function PromoDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [reportVisible, setReportVisible] = useState(false);

  const handleClose = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };
  const trigger = useTriggeredPromoById(id);
  const rule = usePromoRuleById(trigger?.ruleId);
  const team = useTeamById(trigger?.teamId);
  const claimed = useAppStore((s) =>
    trigger ? s.claimedPromoIds.includes(trigger.id) : false,
  );
  const markClaimed = useAppStore((s) => s.markClaimed);
  const unmarkClaimed = useAppStore((s) => s.unmarkClaimed);

  if (!trigger || !rule || !team) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background px-6">
        <Text className="text-base text-muted">Reward not found.</Text>
        <Pressable onPress={handleClose} className="mt-4">
          <Text className="text-base font-semibold text-primary">Go back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const reward = parseRewardText(rule.reward);

  return (
    <SafeAreaView className=" bg-background" edges={["top", "bottom"]}>
      <ScrollView contentContainerClassName="gap-5 px-6 pb-6 pt-4">
        <View className="items-end">
          <Button title="Close" size="sm" onPress={handleClose} />
        </View>

        <TeamHeader team={team} />
        <View className="items-center">
          <CountdownBadge claimBy={trigger.claimBy} />
        </View>

        <RewardCard
          restaurant={rule.restaurant}
          title={reward.title}
          subtitle={reward.subtitle}
          imageKey={rule.rewardImage}
        />

        <View>
          <IconDetailRow
            icon="trophy-outline"
            label="Game result"
            value={trigger.gameInfo}
          />
          <IconDetailRow
            icon="flash-outline"
            label="Trigger"
            value={`${rule.triggerDescription}${rule.venue === "home" ? " — home games only" : ""}`}
          />
          <IconDetailRow
            icon="ticket-outline"
            label="Claim"
            value={rule.claimDeadline}
          />
          <IconDetailRow
            icon="compass-outline"
            label="Redemption"
            value={rule.redemptionNote}
          />
          <IconDetailRow
            icon="information-circle-outline"
            label="Fine print"
            value={rule.finePrint}
            muted
          />
        </View>

        {claimed ? (
          <View className="items-center gap-3">
            <View className="flex-row items-center gap-2 rounded-full bg-success/15 px-6 py-3">
              <Ionicons
                name="checkmark-outline"
                size={20}
                color="#34D399"
                accessible={false}
              />
              <Text className="text-base font-bold text-success">Claimed</Text>
            </View>
          </View>
        ) : hasClaimDestination(rule) ? (
          <Button
            title={claimLabels[rule.claimMethod ?? "app"]}
            variant="white"
            onPress={() =>
              claimPromo(trigger, rule, { fallbackToDetail: false })
            }
          />
        ) : (
          <Button
            title="Mark as claimed"
            variant="white"
            onPress={() => markClaimed(trigger.id)}
          />
        )}
        <View
          className={`flex-row flex-wrap items-center gap-3 ${claimed ? "justify-between" : "justify-center"}`}
        >
          <ReportProblemButton onPress={() => setReportVisible(true)} />
          {claimed && (
            <Pressable
              accessibilityRole="button"
              onPress={() => unmarkClaimed(trigger.id)}
              className="min-h-11 justify-center"
              hitSlop={8}
            >
              <Text className="text-sm font-semibold text-muted">
                Mark as unclaimed
              </Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      <PromoReportModal
        visible={reportVisible}
        ruleId={rule.id}
        triggeredPromoId={trigger.id}
        onClose={() => setReportVisible(false)}
      />
    </SafeAreaView>
  );
}
