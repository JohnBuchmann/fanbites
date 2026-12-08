import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { Text, View } from "react-native";

interface IconDetailRowProps {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  value?: string;
  muted?: boolean;
}

export function IconDetailRow({
  icon,
  label,
  value,
  muted = false,
}: IconDetailRowProps) {
  if (!value) return null;
  return (
    <View className="flex-row gap-3 border-b border-white/10 py-4">
      <Ionicons name={icon} size={20} color="#929299" />
      <View className="flex-1 gap-1.5">
        <Text className="text-xs font-semibold uppercase tracking-wide text-[#929299]">
          {label}
        </Text>
        <Text
          className={`text-sm leading-5 ${muted ? "text-[#929299]" : "text-white/90"}`}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}
