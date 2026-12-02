import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { Card } from '@/components/card';
import { useAppStore } from '@/store/app-store';

const BENEFITS = [
  'Unlimited teams across all leagues',
  'Morning "Expiring Soon" reminder alerts',
  'Ad-free experience',
];

type Plan = 'annual' | 'lifetime';

export default function PaywallScreen() {
  const [plan, setPlan] = useState<Plan>('annual');
  const setPro = useAppStore((s) => s.setPro);

  const handleClose = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  // TODO: replace with RevenueCat purchase flow when backend milestone lands.
  const handlePurchase = () => {
    setPro(true);
    handleClose();
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <ScrollView contentContainerClassName="gap-6 px-6 pb-6 pt-4">
        <View className="items-end">
          <Pressable onPress={handleClose} hitSlop={12}>
            <Text className="text-base font-semibold text-muted">Close</Text>
          </Pressable>
        </View>

        <View className="items-center gap-2">
          <Text className="text-3xl font-bold text-white">FanBites Pro</Text>
          <Text className="text-center text-base text-muted">
            Pays for itself after a single free chicken sandwich.
          </Text>
        </View>

        <Card size="none" className="gap-3 p-5">
          {BENEFITS.map((b) => (
            <View key={b} className="flex-row items-center gap-3">
              <Text className="text-base font-bold text-primary">✓</Text>
              <Text className="flex-1 text-base text-white">{b}</Text>
            </View>
          ))}
        </Card>

        <View className="gap-3">
          <Card
            onPress={() => setPlan('annual')}
            className={
              plan === 'annual'
                ? 'border-primary bg-primary/10'
                : 'bg-card'
            }>
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-bold text-white">Annual</Text>
              <View className="rounded-full bg-primary px-2 py-0.5">
                <Text className="text-xs font-bold text-primary-foreground">
                  7-day free trial
                </Text>
              </View>
            </View>
            <Text className="mt-1 text-2xl font-bold text-white">
              $2.99<Text className="text-sm font-normal text-muted">/year</Text>
            </Text>
          </Card>

          <Card
            onPress={() => setPlan('lifetime')}
            className={
              plan === 'lifetime'
                ? 'border-primary bg-primary/10'
                : 'bg-card'
            }>
            <Text className="text-base font-bold text-white">Lifetime</Text>
            <Text className="mt-1 text-2xl font-bold text-white">
              $9.99<Text className="text-sm font-normal text-muted"> once</Text>
            </Text>
          </Card>
        </View>

        <Pressable
          onPress={handlePurchase}
          className="items-center rounded-xl bg-primary py-4">
          <Text className="text-base font-bold text-primary-foreground">
            {plan === 'annual' ? 'Start free trial' : 'Unlock lifetime'}
          </Text>
        </Pressable>

        <View className="gap-2">
          <Text className="text-center text-xs text-muted">
            {plan === 'annual'
              ? 'Free for 7 days, then $2.99/year. Renews automatically until cancelled.'
              : 'One-time purchase. Yours forever.'}
          </Text>
          <View className="flex-row justify-center gap-4">
            <Pressable onPress={handlePurchase}>
              <Text className="text-xs font-medium text-primary">
                Restore Purchases
              </Text>
            </Pressable>
            <Text className="text-xs text-muted">·</Text>
            <Text className="text-xs text-muted">Terms</Text>
            <Text className="text-xs text-muted">·</Text>
            <Text className="text-xs text-muted">Privacy</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
