import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

import { Card } from '@/components/card';
import { CountdownBadge } from '@/components/countdown-badge';
import { RestaurantPill } from '@/components/restaurant-pill';
import { RewardImage } from '@/components/reward-image';
import { LeagueBadge } from '@/components/league-badge';
import { useTriggeredPromoById } from '@/hooks/use-triggered-promos';
import { usePromoRules } from '@/hooks/use-promo-rules';
import { useTeams } from '@/hooks/use-teams';

export default function DealDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const handleClose = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };
  const trigger = useTriggeredPromoById(id);
  const teams = useTeams();
  const { rulesById } = usePromoRules();
  const rule = trigger ? rulesById.get(trigger.ruleId) : undefined;
  const team = trigger ? teams.find((t) => t.id === trigger.teamId) : undefined;

  if (!trigger || !rule || !team) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background px-6">
        <Text className="text-base text-muted">Deal not found.</Text>
        <Pressable onPress={handleClose} className="mt-4">
          <Text className="text-base font-semibold text-primary">Go back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <ScrollView contentContainerClassName="gap-5 px-6 pb-6 pt-4">
        <View className="items-end">
          <Pressable onPress={handleClose} hitSlop={12}>
            <Text className="text-base font-semibold text-muted">Close</Text>
          </Pressable>
        </View>

        <View className="items-center gap-3">
          <View>
            <RewardImage imageKey={rule.rewardImage} size={88} />
            <LeagueBadge
              league={team.league}
              size={30}
              className="absolute -right-1 -top-1"
            />
          </View>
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
            {rule.venue === 'home' ? ' — home games only' : ''}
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
      </ScrollView>
    </SafeAreaView>
  );
}
