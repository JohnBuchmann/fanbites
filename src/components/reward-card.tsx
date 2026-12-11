import { Text, View } from "react-native";

import { RewardImage } from "@/components/reward-image";
import type { RewardImageKey } from "@/lib/types";
import { Card } from "./card";

interface RewardCardProps {
  restaurant: string;
  title: string;
  subtitle?: string;
  imageKey?: RewardImageKey;
  bordered?: boolean;
}

export function RewardCard({
  title,
  subtitle,
  imageKey,
  bordered = true,
}: RewardCardProps) {
  return (
    <Card bordered={bordered}>
      <View className="flex-row items-center gap-3">
        <View className="min-w-0 flex-1 gap-1">
          {!!title && (
            <Text className="font-poster uppercase tracking-tight text-2xl text-white">
              {title}
            </Text>
          )}
          {!!subtitle && (
            <Text className="text-base leading-6 text-muted">{subtitle}</Text>
          )}
        </View>
        <RewardImage imageKey={imageKey} size={64} />
      </View>
    </Card>
  );
}
