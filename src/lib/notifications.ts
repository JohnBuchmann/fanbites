import { router } from "expo-router";
import { Platform } from "react-native";

import { getMessagingModule } from "@/lib/firebase";

// Topics the device is currently subscribed to, tracked in-memory and
// reconciled whenever team selections / Pro status change.
const subscribedTopics = new Set<string>();
const retiredTopics = new Set<string>(); // TODO: Remove this after all users have been migrated

export async function requestNotificationPermission(): Promise<boolean> {
  try {
    const notifications = await import("expo-notifications");
    if (Platform.OS === "android") {
      await notifications.setNotificationChannelAsync("default", {
        name: "FanBites alerts",
        importance: notifications.AndroidImportance.HIGH,
      });
    }
    const existing = await notifications.getPermissionsAsync();
    const permission =
      existing.granted || !existing.canAskAgain
        ? existing
        : await notifications.requestPermissionsAsync();
    return (
      permission.granted ||
      permission.ios?.status ===
        notifications.IosAuthorizationStatus.PROVISIONAL
    );
  } catch {
    return false;
  }
}

/**
 * Subscribes to alerts for selected teams and removes subscriptions no longer needed.
 * Morning reminder topics are included only for Pro users with reminders enabled.
 * Uses this session's subscription tracking to avoid redundant requests.
 */
export function syncNotificationSubscriptions(
  selectedTeamIds: string[],
  isPro: boolean,
  morningRemindersEnabled: boolean,
): void {
  const mod = getMessagingModule();
  const messaging = mod.getMessaging();

  const wanted = new Set<string>(selectedTeamIds);
  if (isPro && morningRemindersEnabled) {
    for (const id of selectedTeamIds) wanted.add(`remind_${id}`);
  }
  // Clean up legacy topics TODO: Remove this after all users have been migrated
  for (const id of selectedTeamIds) {
    for (const legacyTopic of [`nba_${id}`, `remind_nba_${id}`]) {
      if (!wanted.has(legacyTopic) && !retiredTopics.has(legacyTopic)) {
        retiredTopics.add(legacyTopic);
        mod.unsubscribeFromTopic(messaging, legacyTopic).catch(() => {
          retiredTopics.delete(legacyTopic);
        });
      }
    }
  }

  for (const topic of wanted) {
    if (!subscribedTopics.has(topic)) {
      subscribedTopics.add(topic);
      mod
        .subscribeToTopic(messaging, topic)
        .catch(() => subscribedTopics.delete(topic));
    }
  }
  for (const topic of subscribedTopics) {
    if (!wanted.has(topic)) {
      subscribedTopics.delete(topic);
      mod.unsubscribeFromTopic(messaging, topic).catch(() => {});
    }
  }
}

/**
 * Displays FCM notifications that arrive while the app is in the foreground.
 * Returns an unsubscribe function.
 */
export function subscribeToForegroundNotifications(): () => void {
  const mod = getMessagingModule();
  const messaging = mod.getMessaging();
  return mod.onMessage(messaging, (remoteMessage) => {
    import("expo-notifications")
      .then((notifications) =>
        notifications.scheduleNotificationAsync({
          content: {
            title: remoteMessage.notification?.title ?? "FanBites",
            body: remoteMessage.notification?.body ?? undefined,
            data: remoteMessage.data ?? {},
          },
          trigger: null,
        }),
      )
      .catch(() => {});
  });
}

/** Route a tapped push notification to the promo detail screen. */
export function handleNotificationOpen(
  remoteMessage: { data?: Record<string, unknown> } | null,
): void {
  const promoId = remoteMessage?.data?.promoId;
  if (typeof promoId === "string" && promoId) {
    router.push(`/promo/${promoId}`);
  }
}
