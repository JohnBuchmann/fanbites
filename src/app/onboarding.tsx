import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DisclaimerBanner } from '@/components/disclaimer-banner';
import { TeamPicker } from '@/components/team-picker';
import { requestNotificationPermission } from '@/lib/notifications';
import { FREE_TEAM_LIMIT, useAppStore } from '@/store/app-store';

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
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <View className="gap-4 px-4 pb-3 pt-2">
        <View className="flex-row items-start justify-between">
          <View className="gap-1">
            <Text className="text-2xl font-bold text-white">FanBites</Text>
            <Text className="text-sm text-muted">
              Get alerted when your team earns you free food.
            </Text>
          </View>
          <Pressable
            disabled={selectedTeamIds.length === 0}
            onPress={handleContinue}
            hitSlop={12}>
            <Text
              className={`text-base font-semibold ${
                selectedTeamIds.length === 0 ? 'text-muted' : 'text-primary'
              }`}>
              Continue →
            </Text>
          </Pressable>
        </View>
        <DisclaimerBanner />
      </View>

      <TeamPicker />

      <View className="gap-2 border-t border-border px-4 pb-2 pt-3">
        <Text className="text-center text-xs text-muted">
          {isPro
            ? `${selectedTeamIds.length} team${selectedTeamIds.length === 1 ? '' : 's'} selected`
            : `Free tier: ${FREE_TEAM_LIMIT} team — go Pro for unlimited`}
        </Text>
        <Pressable
          disabled={selectedTeamIds.length === 0}
          onPress={handleContinue}
          className={`items-center rounded-xl py-3.5 ${
            selectedTeamIds.length === 0 ? 'bg-border' : 'bg-primary'
          }`}>
          <Text
            className={`text-base font-bold ${
              selectedTeamIds.length === 0 ? 'text-muted' : 'text-primary-foreground'
            }`}>
            Continue
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
