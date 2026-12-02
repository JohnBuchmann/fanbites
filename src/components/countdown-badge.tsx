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
  const label = isExpired
    ? "Expired"
    : `Redeem by ${format(claimDate, "EEE, MMM d 'at' h:mm a")}`;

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
    <View
      className={`self-start rounded-full px-3 py-1 ${
        isExpired ? "bg-card" : "bg-primary/15"
      }`}
    >
      <Text
        className={`text-xs font-semibold ${
          isExpired ? "text-muted" : "text-primary"
        }`}
      >
        {label}
      </Text>
    </View>
  );
}
