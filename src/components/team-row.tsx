import { useState } from "react";
import { Modal, Pressable, Switch, Text, View } from "react-native";

import { Card } from "@/components/card";
import { RewardImage } from "@/components/reward-image";
import { TeamBadge } from "@/components/team-badge";
import { TextButton } from "@/components/text-button";
import type { PromoRule, Team } from "@/lib/types";
import { RestaurantPill } from "./restaurant-pill";

interface TeamRowProps {
  team: Team;
  selected: boolean;
  onToggle: () => void;
  rule?: PromoRule;
}

function DetailRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <View className="gap-1">
      <Text className="text-xs font-semibold uppercase tracking-wide text-muted">
        {label}
      </Text>
      <Text className="text-sm leading-5 text-white/90">{value}</Text>
    </View>
  );
}

export function TeamRow({ team, selected, onToggle, rule }: TeamRowProps) {
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);

  return (
    <>
      <Card size="sm" className="flex-row items-center gap-3">
        <Pressable
          onPress={() => rule && setDetailsModalVisible(true)}
          disabled={!rule}
          className="flex-1 flex-row items-center gap-3"
        >
          <TeamBadge team={team} />
          <View className="flex-1 gap-0.5">
            <Text
              className={`text-base ${rule ? "font-semibold text-white" : "text-muted"}`}
            >
              {team.city} {team.name}
            </Text>
            <Text
              className={`text-xs ${rule ? "text-white/80" : "text-muted"}`}
              numberOfLines={3}
            >
              {rule
                ? `${rule.restaurant} \n• ${rule.reward} \n• ${rule.triggerDescription}`
                : "No active promo this season"}
            </Text>
          </View>
        </Pressable>
        <Switch
          disabled={!rule}
          value={selected}
          onValueChange={onToggle}
          trackColor={{ false: "#2E2E34", true: "#F59E0B" }}
          thumbColor={rule ? "#ffffff" : "#6B7280"}
        />
      </Card>

      <Modal
        visible={detailsModalVisible && !!rule}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailsModalVisible(false)}
      >
        <Pressable
          onPress={() => setDetailsModalVisible(false)}
          className="flex-1 items-center justify-center bg-black/70 px-4"
        >
          <Pressable>
            <View className="w-full max-w-md gap-4 rounded-2xl border border-border bg-[#333333] p-6">
              <View className="flex-row items-center gap-3">
                <TeamBadge team={team} />
                <View className="flex-1">
                  <Text className="text-lg font-bold text-white">
                    {team.city} {team.name}
                  </Text>
                  <RestaurantPill restaurant={rule?.restaurant || ""} />
                </View>
                <RewardImage imageKey={rule?.rewardImage} size={80} />
              </View>
              <View className="gap-3">
                <DetailRow label="Reward" value={rule?.reward} />
                <DetailRow label="Trigger" value={rule?.triggerDescription} />
                <DetailRow label="Claim" value={rule?.claimDeadline} />
                <DetailRow label="Redemption" value={rule?.redemptionNote} />
                <DetailRow label="Fine print" value={rule?.finePrint} />
              </View>
              <TextButton
                title="Close"
                align="right"
                onPress={() => setDetailsModalVisible(false)}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
