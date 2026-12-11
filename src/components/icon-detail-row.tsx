import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { Text, View } from "react-native";

import { colors } from "@/lib/colors";

interface IconDetailRowProps {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  value?: string;
  muted?: boolean;
  last?: boolean;
}

export function IconDetailRow({
  icon,
  label,
  value,
  muted = false,
  last = false,
}: IconDetailRowProps) {
  if (!value) return null;
  return (
    <View
      className={`flex-row gap-3 py-4 ${last ? "" : "border-b border-border"}`}
    >
      <Ionicons name={icon} size={20} color={colors.muted} />
      <View className="flex-1 gap-1.5">
        <Text className="text-xs font-semibold uppercase tracking-wide text-muted">
          {label}
        </Text>
        <Text
          className={`text-sm leading-5 ${muted ? "text-muted" : "text-white/90"}`}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}
