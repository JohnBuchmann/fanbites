import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { TeamPicker } from "@/components/team-picker";
import { FREE_TEAM_LIMIT, useAppStore } from "@/store/app-store";

export default function TeamsScreen() {
  const isPro = useAppStore((s) => s.isPro);
  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);

  const handleClose = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <View className="gap-4 px-4 pb-3 pt-2">
        <View className="flex-row items-start justify-between">
          <View className="gap-1">
            <Text className="text-2xl font-bold text-white">
              {hasCompletedOnboarding
                ? "Manage your teams"
                : "Choose your local teams"}
            </Text>
            {!isPro && (
              <Text className="text-base text-muted">
                {`Free tier: ${FREE_TEAM_LIMIT} team — `}
                <Text
                  onPress={() => router.push("/paywall")}
                  className="font-semibold text-primary underline"
                >
                  go Pro for unlimited
                </Text>
                .
              </Text>
            )}
          </View>
          <Pressable onPress={handleClose} hitSlop={12}>
            <Text className="text-base font-semibold text-muted">Close</Text>
          </Pressable>
        </View>
        {/* <DisclaimerBanner /> */}
      </View>

      <TeamPicker />

      <View className="border-t border-border px-4 pb-2 pt-3">
        <Button title="Done" onPress={handleClose} />
      </View>
    </SafeAreaView>
  );
}
