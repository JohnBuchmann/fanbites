import { Image, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card } from "@/components/card";
import { EmptyState } from "@/components/empty-state";
import { ScreenGradient } from "@/components/screen-gradient";
import { SectionHeader } from "@/components/section-header";
import { TeamBadge } from "@/components/team-badge";
import { TriggeredPromoCard } from "@/components/triggered-promo-card";
import { usePromoRules } from "@/hooks/use-promo-rules";
import { useTeams } from "@/hooks/use-teams";
import { useTriggeredPromos } from "@/hooks/use-triggered-promos";
import { useAppStore } from "@/store/app-store";

export default function RewardsScreen() {
  const selectedTeamIds = useAppStore((s) => s.selectedTeamIds);
  const teams = useTeams();
  const { rulesById, rulesByTeam } = usePromoRules();
  const { active: activeRewards, history } =
    useTriggeredPromos(selectedTeamIds);
  const teamById = new Map(teams.map((t) => [t.id, t]));

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenGradient />
      <View className="flex-row items-center gap-2 border-b border-border px-4 py-3">
        <Image
          source={require("@/assets/images/logo-mark.png")}
          style={{ width: 26, height: 24 }}
        />
        <Text className="font-poster tracking-tight text-2xl text-white">
          FanBites Rewards
        </Text>
      </View>
      <ScrollView contentContainerClassName="gap-5 px-4 pb-8 pt-4">
        <View className="gap-4">
          <SectionHeader
            title={`${selectedTeamIds.length} team${
              selectedTeamIds.length === 1 ? "" : "s"
            } followed · ${
              activeRewards.length === 0
                ? "none claimable yet"
                : `${activeRewards.length} claimable now`
            }`}
          />
          {activeRewards.length === 0 ? (
            <EmptyState
              title="No food deals right now"
              message="We’ll notify you when your teams unlock an offer."
              image={require("@/assets/images/mascot/mascot-no-results.png")}
            />
          ) : (
            activeRewards.map((t) => (
              <TriggeredPromoCard
                key={t.id}
                trigger={t}
                rule={rulesById.get(t.ruleId)}
                team={teamById.get(t.teamId)}
              />
            ))
          )}
        </View>
        {selectedTeamIds.length === 0 && (
          <View className="gap-3">
            <SectionHeader title="My teams" />
            {selectedTeamIds.map((teamId) => {
              const team = teamById.get(teamId);
              if (!team) return null;
              const rule = rulesByTeam.get(teamId);
              const lastHit = history.find((t) => t.teamId === teamId);
              return (
                <Card key={teamId} className="gap-2">
                  <View className="flex-row items-center gap-3">
                    <TeamBadge team={team} size={36} />
                    <Text className="flex-1 text-base font-semibold text-white">
                      {team.city} {team.name}
                    </Text>
                  </View>
                  {rule ? (
                    <Text className="text-sm text-white">
                      {rule.restaurant}: {rule.reward}
                    </Text>
                  ) : (
                    <Text className="text-sm text-muted">
                      No active promo this season
                    </Text>
                  )}
                  {rule ? (
                    <Text className="text-xs text-muted">
                      Trigger: {rule.triggerDescription}
                      {rule.venue === "home" ? " (home games)" : ""}
                    </Text>
                  ) : null}
                  {lastHit ? (
                    <Text className="text-xs text-muted">
                      Last triggered: {lastHit.gameInfo}
                    </Text>
                  ) : null}
                </Card>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
