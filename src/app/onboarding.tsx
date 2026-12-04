import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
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
            <Text className="text-base">
              Pick your local teams below — each has its own restaurant deal.
              When one wins or hits a scoring milestone in a real game,
              you score free food — we&apos;ll send a push notification
              when you&apos;re ready to claim.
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
        <Button
          title="Continue"
          disabled={selectedTeamIds.length === 0}
          onPress={handleContinue}
        />
      </View>
    </SafeAreaView>
  );
}
