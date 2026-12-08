import type { ComponentProps } from "react";
import { KeyboardAvoidingView, Modal, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PromoReportForm } from "@/components/promo-report-form";

interface PromoReportModalProps extends ComponentProps<typeof PromoReportForm> {
  visible: boolean;
}

export function PromoReportModal({
  visible,
  onClose,
  ...formProps
}: PromoReportModalProps) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView className="flex-1 bg-background">
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerClassName="p-6"
          >
            {visible && (
              <PromoReportForm
                key={JSON.stringify([formProps.ruleId, formProps.teamId, formProps.triggeredPromoId])}
                {...formProps}
                onClose={onClose}
              />
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
