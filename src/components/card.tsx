import { Pressable, View, type ViewProps } from "react-native";

type CardSize = "sm" | "md" | "none";

interface CardProps extends ViewProps {
  size?: CardSize;
  onPress?: () => void;
  bordered?: boolean;
}

const sizeClasses: Record<CardSize, string> = {
  sm: "rounded-xl px-4 py-3",
  md: "rounded-2xl p-4",
  none: "rounded-2xl",
};

export function Card({
  size = "md",
  onPress,
  bordered = true,
  className,
  ...props
}: CardProps) {
  const classes =
    `${bordered ? "border border-border " : ""}bg-card ${sizeClasses[size]} ${className ?? ""}`.trim();

  if (onPress) {
    return <Pressable onPress={onPress} className={classes} {...props} />;
  }
  return <View className={classes} {...props} />;
}
