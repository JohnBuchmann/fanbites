import { Text, View } from "react-native";

export function DisclaimerBanner() {
  return (
    <View className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3">
      <Text className="text-sm text-primary">
        Select teams in your area. Most food rewards are geo-fenced by the
        restaurant&apos;s app and require you to be in that team&apos;s local
        market to claim.
      </Text>
    </View>
  );
}
