import { Text, View } from "react-native";

import { RestaurantPill } from "@/components/restaurant-pill";
import { RewardImage } from "@/components/reward-image";
import type { RewardImageKey } from "@/lib/types";
import { Card } from "./card";

interface RewardCardProps {
  restaurant: string;
  title: string;
  subtitle?: string;
  imageKey?: RewardImageKey;
}

export function RewardCard({
  restaurant,
  title,
  subtitle,
  imageKey,
}: RewardCardProps) {
  return (
    <Card>
      <RestaurantPill restaurant={restaurant} />

      <View className="flex-row items-center gap-3">
        <View className="min-w-0 flex-1 gap-1">
          {!!title && (
            <Text className="text-2xl font-bold text-white">{title}</Text>
          )}
          {!!subtitle && (
            <Text className="text-base leading-6 text-[#a1a1aa]">{subtitle}</Text>
          )}
        </View>
        <RewardImage imageKey={imageKey} size={64} />
      </View>
    </Card>
  );
}
