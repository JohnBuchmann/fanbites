import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, type PressableProps } from "react-native";

interface CloseButtonProps extends Omit<PressableProps, "children"> {
  size?: number;
  color?: string;
}

export function CloseButton({
  size = 28,
  color = "#FFFFFFB3",
  className,
  ...props
}: CloseButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Close"
      className={`min-h-11 min-w-11 items-center justify-center -mr-2 -mt-2 ${className ?? ""}`.trim()}
      {...props}
    >
      <Ionicons name="close-outline" size={size} color={color} />
    </Pressable>
  );
}
