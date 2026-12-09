import { useState } from "react";
import { Pressable, Switch, Text, View } from "react-native";

import { RestaurantPill } from "@/components/restaurant-pill";
import { TeamBadge } from "@/components/team-badge";
import type { PromoRule, Team } from "@/lib/types";
import { TeamDetailsModal } from "./team-details-modal";

interface TeamCardProps {
  team: Team;
  selected: boolean;
  onToggle: () => void;
  rule?: PromoRule;
}

export function TeamCard({ team, selected, onToggle, rule }: TeamCardProps) {
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);

  return (
    <>
      <View className="flex-row items-center">
        <Pressable
          onPress={() => setDetailsModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={`View ${team.city} ${team.name} promo details`}
          className="flex-1 flex-row items-center gap-4"
        >
          <TeamBadge team={team} />
          <View className="flex-1 gap-1.5">
            <Text
              className={`text-base ${rule ? "font-semibold text-white" : "text-muted"}`}
            >
              {team.city} {team.name}
            </Text>
            {rule ? (
              <>
                <RestaurantPill restaurant={rule.restaurant} />
                <Text className="text-xs text-white" numberOfLines={2}>
                  {rule.reward}
                </Text>
                <Text className="text-xs text-muted" numberOfLines={2}>
                  • {rule.triggerDescription}
                </Text>
              </>
            ) : (
              <Text className="text-xs text-muted">
                No active promo this season
              </Text>
            )}
          </View>
        </Pressable>
        <Switch
          disabled={!rule}
          value={selected}
          onValueChange={onToggle}
          trackColor={{ false: "#2E2E34", true: "#F59E0B" }}
          thumbColor={rule ? "#ffffff" : "#6B7280"}
        />
      </View>

      <TeamDetailsModal
        team={team}
        rule={rule}
        visible={detailsModalVisible}
        onClose={() => setDetailsModalVisible(false)}
      />
    </>
  );
}
