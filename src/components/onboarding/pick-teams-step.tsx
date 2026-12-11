import { Text, View } from "react-native";

import { TeamPicker } from "@/components/team-picker";

export function PickTeamsStep() {
  return (
    <View className="flex-1">
      <View className="gap-1 px-4 pb-4 pt-4">
        <Text className="font-poster uppercase tracking-tight text-2xl text-white">
          Follow your local teams
        </Text>
      </View>
      <TeamPicker />
    </View>
  );
}
