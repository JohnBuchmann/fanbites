import { useEffect, useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { Button } from "@/components/button";
import { colors } from "@/lib/colors";
import { promoReportReasons, sendPromoReport } from "@/lib/promo-reports";
import type { PromoReportReason } from "@/lib/types";

interface PromoReportFormProps {
  ruleId?: string;
  teamId?: string;
  triggeredPromoId?: string;
  onClose: () => void;
}

export function PromoReportForm({
  ruleId,
  teamId,
  triggeredPromoId,
  onClose,
}: PromoReportFormProps) {
  const [reason, setReason] = useState<PromoReportReason | undefined>(
    teamId ? "missing_promo" : undefined,
  );
  // if there is a teamId, only show "missing_promo" and "other" as options. otherwise show all options
  const reasons = teamId
    ? promoReportReasons.filter(
        (option) =>
          option.value === "missing_promo" || option.value === "other",
      )
    : promoReportReasons;
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const mounted = useRef(true);
  const attempt = useRef<
    { content: string; id: string; startedAt: number } | undefined
  >(undefined);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const submit = async () => {
    if (pending.current || !reason) return;
    const content = JSON.stringify({
      ruleId,
      teamId,
      triggeredPromoId,
      reason,
      notes: notes.trim(),
    });
    if (
      attempt.current?.content === content &&
      Date.now() - attempt.current.startedAt >= 23 * 60 * 60 * 1000
    ) {
      setError(
        "This submission is too old to retry safely. Close the form and check whether it was sent before starting a new report.",
      );
      return;
    }
    if (attempt.current?.content !== content) {
      attempt.current = {
        content,
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2).padEnd(10, "0")}-${Math.random().toString(36).slice(2).padEnd(10, "0")}`,
        startedAt: Date.now(),
      };
    }
    pending.current = true;
    setSubmitting(true);
    setError("");
    try {
      await sendPromoReport({
        requestId: attempt.current.id,
        ruleId,
        teamId,
        triggeredPromoId,
        reason,
        notes: notes.trim(),
      });
      if (mounted.current) setSent(true);
    } catch (cause) {
      if (mounted.current)
        setError(
          cause instanceof Error
            ? cause.message
            : "Couldn't send your report. Please try again.",
        );
    } finally {
      pending.current = false;
      if (mounted.current) setSubmitting(false);
    }
  };

  return (
    <View className="gap-4">
      <Text
        accessibilityRole="header"
        className="font-poster uppercase tracking-tight text-xl text-white"
      >
        Report a problem
      </Text>
      {sent ? (
        <>
          <Text
            accessibilityLiveRegion="polite"
            className="text-base text-white"
          >
            Report sent. Thanks for helping!
          </Text>
          <Button title="Done" onPress={onClose} />
        </>
      ) : (
        <>
          <Text className="text-sm text-muted">
            What’s wrong? Your feedback will be emailed to the FanBites team.
          </Text>
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="Problem reason"
            className="gap-1"
          >
            {reasons.map((option) => (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{
                  checked: reason === option.value,
                  disabled: submitting,
                }}
                disabled={submitting}
                onPress={() => {
                  setReason(option.value);
                  setError("");
                }}
                className={`min-h-12 justify-center rounded-xl border px-4 py-3 ${reason === option.value ? "border-primary bg-primary/15" : "border-border"}`}
              >
                <Text
                  className={
                    reason === option.value
                      ? "font-semibold text-primary"
                      : "text-white"
                  }
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text className="text-sm font-semibold text-white">
            Notes (optional)
          </Text>
          <TextInput
            accessibilityLabel="Additional notes (optional)"
            value={notes}
            onChangeText={(value) => {
              setNotes(value);
              setError("");
            }}
            editable={!submitting}
            multiline
            maxLength={1000}
            textAlignVertical="top"
            placeholder="Tell us what needs correcting…"
            placeholderTextColor={colors.muted}
            className="min-h-28 rounded-xl border border-border bg-background p-3 text-base text-white"
          />
          <Text className="text-right text-xs text-muted">
            {notes.length}/1000
          </Text>
          {error ? (
            <Text accessibilityRole="alert" className="text-sm text-red-400">
              {error}
            </Text>
          ) : null}
          <View className="flex-row gap-3">
            <Button
              title="Cancel"
              variant="outline"
              disabled={submitting}
              onPress={onClose}
              className="flex-1"
            />
            <Button
              title={submitting ? "Sending…" : "Send"}
              disabled={!reason || submitting}
              onPress={submit}
              className="flex-1"
            />
          </View>
        </>
      )}
    </View>
  );
}
