import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { HowItWorksStep } from "@/components/onboarding/how-it-works-step";
import { IntroStep } from "@/components/onboarding/intro-step";
import { PagerDots } from "@/components/onboarding/pager-dots";
import { PickTeamsStep } from "@/components/onboarding/pick-teams-step";
import { ScreenGradient } from "@/components/screen-gradient";
import { colors } from "@/lib/colors";
import { requestNotificationPermission } from "@/lib/notifications";
import { useAppStore } from "@/store/app-store";

const STEP_COUNT = 3;

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const selectedTeamIds = useAppStore((s) => s.selectedTeamIds);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const setHasRequestedNotifications = useAppStore(
    (s) => s.setHasRequestedNotifications,
  );

  const isLastStep = step === STEP_COUNT - 1;

  const handleContinue = () => {
    completeOnboarding();
    requestNotificationPermission().finally(() =>
      setHasRequestedNotifications(true),
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <ScreenGradient />
      <View className="flex-row items-center gap-2 px-4 pb-2 pt-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          disabled={step === 0}
          onPress={() => setStep((s) => Math.max(0, s - 1))}
          hitSlop={12}
          className="h-8 w-8 items-center justify-center"
        >
          <Ionicons
            name="chevron-back"
            size={24}
            color={step === 0 ? "transparent" : colors.muted}
          />
        </Pressable>
        <Image
          source={require("@/assets/images/logo-mark.png")}
          style={{ width: 26, height: 24 }}
          resizeMode="contain"
        />
        <Text className="font-poster tracking-tight text-2xl text-white">
          FanBites
        </Text>
      </View>

      {step === 0 && <IntroStep />}
      {step === 1 && <HowItWorksStep />}
      {step === 2 && <PickTeamsStep />}

      <View className="gap-6 border-t border-border px-4 pb-3 pt-6">
        <PagerDots count={STEP_COUNT} active={step} />
        {/* {isLastStep && (
          <Text className="text-center text-xs text-muted">
            {isPro
              ? `${selectedTeamIds.length} team${selectedTeamIds.length === 1 ? "" : "s"} selected`
              : `Free tier: ${FREE_TEAM_LIMIT} team — go Pro for unlimited`}
          </Text>
        )} */}
        <Button
          size="lg"
          title={isLastStep ? "Get Started" : "Next"}
          disabled={isLastStep && selectedTeamIds.length === 0}
          onPress={() =>
            isLastStep ? handleContinue() : setStep((s) => s + 1)
          }
        />
      </View>
    </SafeAreaView>
  );
}
