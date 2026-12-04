import { Image, Text, View, type ImageSourcePropType } from "react-native";

import type { RewardImageKey } from "@/lib/types";

const REWARD_IMAGE_SOURCES: Partial<
  Record<RewardImageKey, ImageSourcePropType>
> = {
  antojitos: require("@/assets/images/food/antijitos.png"),
  "breakfast-taco": require("@/assets/images/food/breakfast-taco.png"),
  burger: require("@/assets/images/food/burger.png"),
  "chicken-sandwich": require("@/assets/images/food/chicken-sandwich.png"),
  coffee: require("@/assets/images/food/coffee.png"),
  frosty: require("@/assets/images/food/icecream.png"),
  nuggets: require("@/assets/images/food/nuggets.png"),
  taco: require("@/assets/images/food/taco.png"),
  fries: require("@/assets/images/food/fries.png"),
  pizza: require("@/assets/images/food/pizza.png"),
  hotdog: require("@/assets/images/food/hotdog.png"),
  "cheese-curds": require("@/assets/images/food/cheese-curds.png"),
  sub: require("@/assets/images/food/sub.png"),
};

const REWARD_EMOJIS: Record<RewardImageKey, string> = {
  antojitos: "🧀",
  "breakfast-taco": "🌮",
  burger: "🍔",
  "chicken-sandwich": "🥪",
  coffee: "☕",
  frosty: "🍦",
  nuggets: "🍗",
  taco: "🌮",
  fries: "🍟",
  pizza: "🍕",
  hotdog: "🌭",
  "cheese-curds": "🧀",
  sub: "🥪",
  biscuit: "🥐",
  "breakfast-sandwich": "🥪",
  burrito: "🌯",
  chili: "🥣",
  rotisserie: "🍗",
  sandwich: "🥪",
  sizzli: "🥪",
  soda: "🥤",
  "waffle-fries": "🍟",
  wings: "🍗",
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
        <Text style={{ fontSize: size * 0.45 }}>{REWARD_EMOJIS[imageKey]}</Text>
      )}
    </View>
  );
}
