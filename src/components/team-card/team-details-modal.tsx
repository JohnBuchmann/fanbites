import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import { CloseButton } from "@/components/close-button";
import { IconDetailRow } from "@/components/icon-detail-row";
import { PromoReportForm } from "@/components/promo-report-form";
import { ReportProblemButton } from "@/components/report-problem-button";
import { RewardCard } from "@/components/reward-card";
import { TeamHeader } from "@/components/team-header";
import { parseRewardText } from "@/lib/parse-reward-text";
import type { PromoRule, Team } from "@/lib/types";

interface TeamDetailsModalProps {
  team: Team;
  rule?: PromoRule;
  visible: boolean;
  onClose: () => void;
}

export function TeamDetailsModal({
  team,
  rule,
  visible,
  onClose,
}: TeamDetailsModalProps) {
  const [reportVisible, setReportVisible] = useState(false);
  const { title: rewardTitle, subtitle: rewardSubtitle } = parseRewardText(
    rule?.reward,
  );
  const closeDetails = () => {
    setReportVisible(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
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
            className="max-h-full w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card"
            onPress={(event) => event.stopPropagation()}
            accessibilityViewIsModal
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerClassName="p-5"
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
                  <CloseButton
                    accessibilityLabel="Close details"
                    onPress={closeDetails}
                    className="self-end"
                  />
                  <View className="mb-4">
                    <TeamHeader team={team} />
                  </View>
                  {!rule && (
                    <Text className="text-sm leading-5 text-white/90">
                      No active promo is listed for this team. Know of one?
                      Report it below so we can update the app.
                    </Text>
                  )}
                  {!!rule?.reward && (
                    <RewardCard
                      restaurant={rule.restaurant}
                      title={rewardTitle}
                      subtitle={rewardSubtitle}
                      imageKey={rule.rewardImage}
                      bordered={false}
                    />
                  )}
                  <View className="mt-4">
                    <IconDetailRow
                      icon="flash-outline"
                      label="Trigger"
                      value={rule?.triggerDescription}
                    />
                    <IconDetailRow
                      icon="ticket-outline"
                      label="Claim"
                      value={rule?.claimDeadline}
                    />
                    <IconDetailRow
                      icon="compass-outline"
                      label="Redemption"
                      value={rule?.redemptionNote}
                    />
                    <IconDetailRow
                      icon="information-circle-outline"
                      label="Fine print"
                      value={rule?.finePrint}
                      muted
                      last
                    />
                  </View>
                  <View className="mt-6 flex-row flex-wrap items-center justify-between gap-3">
                    <ReportProblemButton
                      onPress={() => setReportVisible(true)}
                    />

                    {/* <Button title="Close" size="sm" onPress={closeDetails} /> */}
                  </View>
                </>
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
