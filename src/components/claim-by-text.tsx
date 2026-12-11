import Ionicons from "@expo/vector-icons/Ionicons";
import { format, isPast, parseISO } from "date-fns";
import { Text, View } from "react-native";

import { colors } from "@/lib/colors";

interface ClaimByTextProps {
  claimBy: string;
  plain?: boolean;
  oneLiner?: boolean;
}

export function ClaimByText({
  claimBy,
  plain = false,
  oneLiner = false,
}: ClaimByTextProps) {
  const claimDate = parseISO(claimBy);
  const isExpired = isPast(claimDate);
  const dateLabel = format(claimDate, "EEE, MMM d 'at' h:mm a");

  if (plain) {
    return (
      <Text
        className={`text-sm font-medium ${isExpired ? "text-muted" : "text-white"}`}
      >
        Claim by{oneLiner ? " " : "\n"}
        {dateLabel}
      </Text>
    );
  }

  return (
    <View className="flex-row items-center gap-2 rounded-full px-3 py-1">
      <Ionicons name="time-outline" size={24} color={colors.primary} />
      <Text className="shrink text-sm font-semibold text-primary">
        Claim by{oneLiner ? " " : "\n"}
        <Text className="text-white/80">{dateLabel}</Text>
      </Text>
    </View>
  );
}
