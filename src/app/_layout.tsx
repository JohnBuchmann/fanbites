import "@/global.css";

import { DarkTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { getMessagingModule } from "@/lib/firebase";
import {
  handleNotificationOpen,
  subscribeToForegroundNotifications,
  syncNotificationSubscriptions,
} from "@/lib/notifications";
import { useAppStore } from "@/store/app-store";

SplashScreen.preventAutoHideAsync();

const MIN_SPLASH_DURATION_MS = 2000;
const splashScreenShownAt = Date.now();

export default function RootLayout() {
  const hasHydrated = useAppStore((s) => s._hasHydrated);
  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);
  const selectedTeamIds = useAppStore((s) => s.selectedTeamIds);
  const isPro = useAppStore((s) => s.isPro);
  const morningRemindersEnabled = useAppStore((s) => s.morningRemindersEnabled);

  useEffect(() => {
    if (hasHydrated) {
      // guarantees splash screen is visible for at least MIN_SPLASH_DURATION_MS
      const splashElapsedMs = Date.now() - splashScreenShownAt;
      const hideDelayMs = Math.max(0, MIN_SPLASH_DURATION_MS - splashElapsedMs);
      const timer = setTimeout(() => SplashScreen.hideAsync(), hideDelayMs);
      return () => clearTimeout(timer);
    }
  }, [hasHydrated]);

  // Keep FCM topic subscriptions in sync with team/pro state.
  useEffect(() => {
    if (hasHydrated) {
      syncNotificationSubscriptions(
        selectedTeamIds,
        isPro,
        morningRemindersEnabled,
      );
    }
  }, [hasHydrated, selectedTeamIds, isPro, morningRemindersEnabled]);

  // Route notification taps (foreground + cold start) to the deal screen.
  useEffect(() => {
    if (!hasHydrated) return;
    const mod = getMessagingModule();
    const messaging = mod.getMessaging();

    mod.getInitialNotification(messaging).then(handleNotificationOpen);
    const unsubscribeOpened = mod.onNotificationOpenedApp(
      messaging,
      handleNotificationOpen,
    );
    const unsubscribeForeground = subscribeToForegroundNotifications();
    return () => {
      unsubscribeOpened();
      unsubscribeForeground();
    };
  }, [hasHydrated]);

  if (!hasHydrated) {
    return null;
  }

  return (
    <ThemeProvider value={DarkTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#121212" },
        }}
      >
        <Stack.Protected guard={!hasCompletedOnboarding} redirectTo="/">
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected
          guard={hasCompletedOnboarding}
          redirectTo="/onboarding"
        >
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
        <Stack.Screen name="teams" options={{ presentation: "modal" }} />
        <Stack.Screen name="paywall" options={{ presentation: "modal" }} />
        <Stack.Screen name="promo/[id]" options={{ presentation: "modal" }} />
      </Stack>
    </ThemeProvider>
  );
}
