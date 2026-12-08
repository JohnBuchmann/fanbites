import Ionicons from "@expo/vector-icons/Ionicons";
import { format, isPast, parseISO } from "date-fns";
import { Text, View } from "react-native";

interface CountdownBadgeProps {
  claimBy: string;
  plain?: boolean;
}

export function CountdownBadge({
  claimBy,
  plain = false,
}: CountdownBadgeProps) {
  const claimDate = parseISO(claimBy);
  const isExpired = isPast(claimDate);
  const dateLabel = format(claimDate, "EEE, MMM d 'at' h:mm a");
  const label = `Claim by ${dateLabel}`;

  if (plain) {
    return (
      <Text
        className={`text-sm font-medium ${isExpired ? "text-muted" : "text-white"}`}
      >
        {label}
      </Text>
    );
  }

  return (
    <View className="flex-row items-center gap-2 rounded-full px-3 py-1">
      <Ionicons name="time-outline" size={16} color="#FFC120" />
      <Text className="text-sm font-semibold text-primary">
        Claim by <Text className="text-white/80">{dateLabel}</Text>
      </Text>
    </View>
  );
}
