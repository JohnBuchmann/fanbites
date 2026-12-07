import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";

import { Card } from "@/components/card";
import { PromoReportForm } from "@/components/promo-report-form";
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
  const [reportVisible, setReportVisible] = useState(false);
  const closeDetails = () => {
    setDetailsModalVisible(false);
    setReportVisible(false);
  };

  return (
    <>
      <Card size="sm" className="flex-row items-center gap-3">
        <Pressable
          onPress={() => setDetailsModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={`View ${team.city} ${team.name} promo details`}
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
        visible={detailsModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() =>
          reportVisible ? setReportVisible(false) : closeDetails()
        }
      >
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <Pressable
            onPress={closeDetails}
            className="flex-1 items-center justify-center bg-black/70 px-4 py-12"
          >
            <Pressable
              className="max-h-full w-full max-w-md"
              onPress={(event) => event.stopPropagation()}
            >
              <ScrollView
                keyboardShouldPersistTaps="handled"
                className="rounded-2xl border border-border bg-[#333333]"
                contentContainerClassName="gap-4 p-6"
              >
                {reportVisible ? (
                  <PromoReportForm
                    key={rule?.id ?? team.id}
                    ruleId={rule?.id}
                    teamId={rule ? undefined : team.id}
                    onClose={() => setReportVisible(false)}
                  />
                ) : (
                  <>
                    <View className="flex-row items-center gap-3">
                      <TeamBadge team={team} />
                      <View className="flex-1">
                        <Text className="text-lg font-bold text-white">
                          {team.city} {team.name}
                        </Text>
                        {rule && (
                          <RestaurantPill restaurant={rule.restaurant} />
                        )}
                      </View>
                      {rule && (
                        <RewardImage imageKey={rule.rewardImage} size={80} />
                      )}
                    </View>
                    {!rule && (
                      <Text className="text-sm leading-5 text-white/90">
                        No active promo is listed for this team. Know of one?
                        Report it below so we can update the app.
                      </Text>
                    )}
                    <View className="gap-3">
                      <DetailRow label="Reward" value={rule?.reward} />
                      <DetailRow
                        label="Trigger"
                        value={rule?.triggerDescription}
                      />
                      <DetailRow label="Claim" value={rule?.claimDeadline} />
                      <DetailRow
                        label="Redemption"
                        value={rule?.redemptionNote}
                      />
                      <DetailRow label="Fine print" value={rule?.finePrint} />
                    </View>
                    <TextButton
                      title="Report a problem"
                      onPress={() => setReportVisible(true)}
                    />
                    <TextButton
                      title="Close"
                      align="right"
                      onPress={closeDetails}
                    />
                  </>
                )}
              </ScrollView>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
