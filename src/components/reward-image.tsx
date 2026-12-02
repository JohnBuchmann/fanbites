import { Image, Text, View, type ImageSourcePropType } from "react-native";

import type { RewardImageKey } from "@/lib/types";

const REWARD_IMAGE_SOURCES: Partial<
  Record<RewardImageKey, ImageSourcePropType>
> = {};

const REWARD_EMOJIS: Record<RewardImageKey, string> = {
  antojitos: "🧀",
  "breakfast-taco": "🌮",
  burger: "🍔",
  "chicken-sandwich": "🥪",
  coffee: "☕",
  frosty: "🍦",
  nuggets: "🍗",
  taco: "🌮",
  generic: "🎁",
};

export function RewardImage({
  imageKey = "generic",
  size = 72,
}: {
  imageKey?: RewardImageKey;
  size?: number;
}) {
  const source = REWARD_IMAGE_SOURCES[imageKey];

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
      }}
      className="items-center justify-center overflow-hidden bg-background"
    >
      {source ? (
        <Image
          source={source}
          style={{ width: size * 0.78, height: size * 0.78 }}
          resizeMode="contain"
        />
      ) : (
        <Text style={{ fontSize: size * 0.45 }}>
          {REWARD_EMOJIS[imageKey]}
        </Text>
      )}
    </View>
  );
}
