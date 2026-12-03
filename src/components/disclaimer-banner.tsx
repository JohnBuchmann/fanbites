import { Text, View } from "react-native";

export function DisclaimerBanner() {
  return (
    <View className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3">
      <Text className="text-lg text-white">
        Select teams in your area. Most food rewards require you to be in that
        team&apos;s local market to claim.
      </Text>
    </View>
  );
}
