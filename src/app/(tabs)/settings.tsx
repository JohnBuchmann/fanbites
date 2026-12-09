import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { PromoReportModal } from "@/components/promo-report-modal";
import { SectionHeader } from "@/components/section-header";
import { TeamCard } from "@/components/team-card/team-card";
import { usePromoRules } from "@/hooks/use-promo-rules";
import { useTeams } from "@/hooks/use-teams";
import {
  FREE_TEAM_LIMIT,
  MAX_TEAM_LIMIT,
  useAppStore,
} from "@/store/app-store";

export default function SettingsScreen() {
  const [reportVisible, setReportVisible] = useState(false);
  const selectedTeamIds = useAppStore((s) => s.selectedTeamIds);
  const toggleTeam = useAppStore((s) => s.toggleTeam);
  const morningReminders = useAppStore((s) => s.morningRemindersEnabled);
  const setMorningReminders = useAppStore((s) => s.setMorningReminders);
  const isPro = useAppStore((s) => s.isPro);
  const teams = useTeams();
  const { rulesByTeam } = usePromoRules();
  const teamById = new Map(teams.map((t) => [t.id, t]));
  const selectedTeams = selectedTeamIds
    .map((id) => teamById.get(id))
    .filter((t) => t !== undefined);

  const handleToggleTeam = (teamId: string) => {
    const alreadySelected = selectedTeamIds.includes(teamId);
    if (alreadySelected) {
      toggleTeam(teamId);
      return;
    }
    if (selectedTeamIds.length >= MAX_TEAM_LIMIT) {
      Alert.alert(
        "Team limit reached",
        `You can follow up to ${MAX_TEAM_LIMIT} teams. Remove a team to add another.`,
      );
      return;
    }
    if (!isPro && selectedTeamIds.length >= FREE_TEAM_LIMIT) {
      router.push("/paywall");
      return;
    }
    toggleTeam(teamId);
  };

  // const handleReminderToggle = (enabled: boolean) => {
  //   if (enabled && !isPro) {
  //     router.push("/paywall");
  //     return;
  //   }
  //   setMorningReminders(enabled);
  // };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <View className="border-b border-border px-4 py-3">
        <Text className="text-2xl font-bold text-white">Settings</Text>
      </View>
      <ScrollView contentContainerClassName="gap-5 px-4 pb-8 pt-4">
        <SectionHeader title="My teams" />
        <View>
          {selectedTeams.map((team, index) => (
            <View
              key={team.id}
              className={`py-4 ${index < selectedTeams.length - 1 ? "border-b border-white/15" : ""}`}
            >
              <TeamCard
                team={team}
                selected
                onToggle={() => handleToggleTeam(team.id)}
                rule={rulesByTeam.get(team.id)}
              />
            </View>
          ))}
        </View>

        <Button
          title="Manage all teams"
          variant="outline"
          onPress={() => router.push("/teams")}
        />

        {/* <View className="gap-3">
          <SectionHeader title="Notifications" />
          <Card className="gap-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text className="text-base font-semibold text-white">
                  Game trigger alerts
                </Text>
                <Text className="text-xs text-muted">
                  Push notifications when your team earns a reward
                </Text>
              </View>
              <Text className="text-xs font-medium text-muted">Soon</Text>
            </View>
            <View className="h-px bg-border" />
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text className="text-base font-semibold text-white">
                  Morning reminders
                </Text>
                <Text className="text-xs text-muted">
                  8:30 AM nudge before claim deadlines close {!isPro && '(Pro)'}
                </Text>
              </View>
              <Switch
                value={morningReminders}
                onValueChange={handleReminderToggle}
                trackColor={{ false: '#2E2E34', true: '#F59E0B' }}
                thumbColor="#ffffff"
              />
            </View>
          </Card>
        </View> */}

        <View className="gap-3">
          <SectionHeader title="Subscription" />
          {isPro ? (
            <Card className="border-primary/40 bg-primary/10">
              <Text className="text-base font-semibold text-primary">
                FanBites Pro active
              </Text>
              <Text className="text-sm text-muted">
                Unlimited teams and ad-free experience.
              </Text>
            </Card>
          ) : (
            <Pressable
              onPress={() => router.push("/paywall")}
              className="gap-1 rounded-2xl bg-primary p-4"
            >
              <Text className="text-base font-bold text-primary-foreground">
                Upgrade to FanBites Pro
              </Text>
              <Text className="text-sm text-primary-foreground/80">
                Unlimited teams · morning reminders · ad-free
              </Text>
            </Pressable>
          )}
          <Pressable
            onPress={() =>
              Alert.alert(
                "Restore Purchases",
                "Purchases will be handled by RevenueCat at launch.",
              )
            }
          >
            <Text className="text-center text-sm font-medium text-primary">
              Restore Purchases
            </Text>
          </Pressable>
        </View>

        <View className="gap-3">
          <SectionHeader title="About" />
          <Card size="none">
            <Pressable
              accessibilityRole="button"
              onPress={() => setReportVisible(true)}
              className="px-4 py-3.5"
            >
              <Text className="text-base text-white">
                Report a missing reward
              </Text>
            </Pressable>
            <View className="h-px bg-border" />
            <Pressable
              onPress={() => Linking.openURL("https://fanbites.app/privacy")}
              className="px-4 py-3.5"
            >
              <Text className="text-base text-white">Privacy Policy</Text>
            </Pressable>
            <View className="h-px bg-border" />
            <Pressable
              onPress={() => Linking.openURL("https://fanbites.app/terms")}
              className="px-4 py-3.5"
            >
              <Text className="text-base text-white">Terms of Use</Text>
            </Pressable>
          </Card>
          <View className="flex-row items-center justify-center gap-2">
            <Image
              source={require("@/assets/images/splash-icon.png")}
              style={{ width: 120, height: 120 }}
              resizeMode="contain"
            />
            <Text className="text-sm text-muted">FanBites v1.0.0</Text>
          </View>
        </View>
      </ScrollView>
      <PromoReportModal
        visible={reportVisible}
        onClose={() => setReportVisible(false)}
      />
    </SafeAreaView>
  );
}
