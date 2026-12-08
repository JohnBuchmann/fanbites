import { Pressable, View, type ViewProps } from "react-native";

type CardSize = "sm" | "md" | "none";

interface CardProps extends ViewProps {
  size?: CardSize;
  onPress?: () => void;
}

const sizeClasses: Record<CardSize, string> = {
  sm: "rounded-xl px-4 py-3",
  md: "rounded-2xl p-4",
  none: "rounded-2xl",
};

export function Card({ size = "md", onPress, className, ...props }: CardProps) {
  const classes =
    `border border-[white]/20 bg-white/10 ${sizeClasses[size]} ${className ?? ""}`.trim();

  if (onPress) {
    return <Pressable onPress={onPress} className={classes} {...props} />;
  }
  return <View className={classes} {...props} />;
}
