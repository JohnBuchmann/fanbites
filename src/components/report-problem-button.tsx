import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, Text, type PressableProps } from "react-native";

import { colors } from "@/lib/colors";

type ReportProblemButtonProps = Omit<PressableProps, "children">;

export function ReportProblemButton({
  className,
  disabled,
  ...props
}: ReportProblemButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      className={`min-h-11 flex-row items-center gap-2 ${disabled ? "opacity-50" : ""} ${className ?? ""}`.trim()}
      {...props}
    >
      <Ionicons name="flag-outline" size={20} color={colors.muted} />
      <Text className="text-sm font-medium text-white">Report a problem</Text>
    </Pressable>
  );
}
