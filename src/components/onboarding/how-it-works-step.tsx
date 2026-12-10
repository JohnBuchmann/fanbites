import { Text, View } from "react-native";

export function HowItWorksStep() {
  return (
    <View className="flex-1 justify-center gap-8 px-6">
      <View className="gap-3">
        <Text className="text-3xl font-bold text-white">
          Pick your local pro teams.
        </Text>
        <Text className="text-base text-white/80">
          Food promos are tied to sports markets — you need to be in the right
          market to claim them.
        </Text>
      </View>

      <Text className="text-base text-white/80">
        On the next screen, choose the pro sports teams in your market.
        We&apos;ll ask for push notification permission so we can alert you the
        moment a deal unlocks.
      </Text>
    </View>
  );
}
