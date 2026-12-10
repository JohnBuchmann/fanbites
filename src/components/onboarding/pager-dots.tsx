import { View } from "react-native";

interface PagerDotsProps {
  count: number;
  active: number;
}

export function PagerDots({ count, active }: PagerDotsProps) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: count, now: active + 1 }}
      className="flex-row items-center justify-center gap-2"
    >
      {[...Array(count)].map((_, i) => (
        <View
          key={i}
          className={`h-3 rounded-full ${
            i === active ? "w-6 bg-primary" : "w-3 bg-border"
          }`}
        />
      ))}
    </View>
  );
}
