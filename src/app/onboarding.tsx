import { Image, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { TeamPicker } from "@/components/team-picker";
import { requestNotificationPermission } from "@/lib/notifications";
import { FREE_TEAM_LIMIT, useAppStore } from "@/store/app-store";

export default function OnboardingScreen() {
  const selectedTeamIds = useAppStore((s) => s.selectedTeamIds);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const isPro = useAppStore((s) => s.isPro);
  const setHasRequestedNotifications = useAppStore(
    (s) => s.setHasRequestedNotifications,
  );

  const handleContinue = () => {
    completeOnboarding();
    requestNotificationPermission().finally(() =>
      setHasRequestedNotifications(true),
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <View className="gap-4 px-4 pb-3 pt-2">
        <View className="flex-row items-start justify-between">
          <View className="gap-1">
            <View className="flex-row items-center gap-2 mb-6">
              <Image
                source={require("@/assets/images/logo-mark.png")}
                style={{ width: 26, height: 24 }}
                resizeMode="contain"
              />
              <Text className="text-2xl font-bold text-white">
                FanBites Onboarding
              </Text>
            </View>
            <Text className="text-base text-white">
              Pick your LOCAL teams. Each one unlocks a restaurant deal. When
              they win or hit a scoring milestone, you score free food,
              discounts, or BOGO offers. We&apos;ll send a push notification
              when it&apos;s ready to claim.
            </Text>
          </View>
          <Pressable
            disabled={selectedTeamIds.length === 0}
            onPress={handleContinue}
            hitSlop={12}
          >
            <Text
              className={`text-base font-semibold ${
                selectedTeamIds.length === 0 ? "text-muted" : "text-primary"
              }`}
            >
              Continue →
            </Text>
          </Pressable>
        </View>
        {/* <DisclaimerBanner /> */}
      </View>

      <TeamPicker />

      <View className="gap-2 border-t border-border px-4 pb-2 pt-3">
        <Text className="text-center text-xs text-muted">
          {isPro
            ? `${selectedTeamIds.length} team${selectedTeamIds.length === 1 ? "" : "s"} selected`
            : `Free tier: ${FREE_TEAM_LIMIT} team — go Pro for unlimited`}
        </Text>
        <Button
          title="Continue"
          disabled={selectedTeamIds.length === 0}
          onPress={handleContinue}
        />
      </View>
    </SafeAreaView>
  );
}
