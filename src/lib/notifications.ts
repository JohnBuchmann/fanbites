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
        importance: notifications.AndroidImportance.DEFAULT,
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

/** Route a tapped push notification to the deal detail screen. */
export function handleNotificationOpen(
  remoteMessage: { data?: Record<string, unknown> } | null,
): void {
  const dealId = remoteMessage?.data?.dealId;
  if (typeof dealId === "string" && dealId) {
    router.push(`/deal/${dealId}`);
  }
}
