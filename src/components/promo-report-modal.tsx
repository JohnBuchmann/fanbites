import type { ComponentProps } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
} from "react-native";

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
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Pressable
          onPress={onClose}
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
              {visible && (
                <PromoReportForm
                  key={JSON.stringify([formProps.ruleId, formProps.teamId, formProps.triggeredPromoId])}
                  {...formProps}
                  onClose={onClose}
                />
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
