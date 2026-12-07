import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { CountdownBadge } from "@/components/countdown-badge";
import { RestaurantPill } from "@/components/restaurant-pill";
import { PromoReportForm } from "@/components/promo-report-form";
import { RewardImage } from "@/components/reward-image";
import { usePromoRuleById } from "@/hooks/use-promo-rules";
import { useTeamById } from "@/hooks/use-teams";
import { useTriggeredPromoById } from "@/hooks/use-triggered-promos";
import { claimLabels, claimPromo, hasClaimDestination } from "@/lib/claim";
import { useAppStore } from "@/store/app-store";

export default function DealDetailScreen() {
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
    trigger ? s.claimedDealIds.includes(trigger.id) : false,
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

  return (
    <SafeAreaView className=" bg-background" edges={["top", "bottom"]}>
      <ScrollView contentContainerClassName="gap-5 px-6 pb-6 pt-4">
        <View className="items-end">
          <Pressable onPress={handleClose} hitSlop={12}>
            <Text className="text-base font-semibold text-muted">Close</Text>
          </Pressable>
        </View>

        <View className="items-center gap-3">
          <RewardImage imageKey={rule.rewardImage} size={88} />
          <Text className="text-center text-2xl font-bold text-white">
            {rule.reward}
          </Text>
          <Text className="text-base text-muted">
            {team.city} {team.name}
          </Text>
          <RestaurantPill restaurant={rule.restaurant} />
          <CountdownBadge claimBy={trigger.claimBy} />
        </View>

        <Card className="gap-2">
          <Text className="text-xs font-bold uppercase tracking-widest text-muted">
            How it triggered
          </Text>
          <Text className="text-base text-white">{trigger.gameInfo}</Text>
          <Text className="text-sm text-muted">
            Trigger: {rule.triggerDescription}
            {rule.venue === "home" ? " — home games only" : ""}
          </Text>
        </Card>

        <Card className="gap-2">
          <Text className="text-xs font-bold uppercase tracking-widest text-muted">
            How to claim
          </Text>
          <Text className="text-base text-white">{rule.claimDeadline}</Text>
          {rule.redemptionNote ? (
            <Text className="text-sm text-muted">{rule.redemptionNote}</Text>
          ) : null}
        </Card>

        {rule.finePrint ? (
          <Card className="gap-2">
            <Text className="text-xs font-bold uppercase tracking-widest text-muted">
              Fine print
            </Text>
            <Text className="text-sm text-muted">{rule.finePrint}</Text>
          </Card>
        ) : null}

        {claimed ? (
          <View className="items-center gap-3">
            <View className="rounded-full bg-success/15 px-6 py-3">
              <Text className="text-base font-bold text-success">Claimed</Text>
            </View>
            <Pressable onPress={() => unmarkClaimed(trigger.id)} hitSlop={12}>
              <Text className="text-sm font-semibold text-muted">
                Mark as unclaimed
              </Text>
            </Pressable>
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
        <Pressable accessibilityRole="button" onPress={() => setReportVisible(true)} className="min-h-12 items-center justify-center">
          <Text className="text-sm font-semibold text-muted">Report a problem</Text>
        </Pressable>
      </ScrollView>
      <Modal visible={reportVisible} animationType="slide" onRequestClose={() => setReportVisible(false)}>
        <SafeAreaView className="flex-1 bg-background">
          <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="p-6">
              {reportVisible ? <PromoReportForm key={rule.id} ruleId={rule.id} triggeredPromoId={trigger.id} onClose={() => setReportVisible(false)} /> : null}
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}
