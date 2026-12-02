import { Text, View } from "react-native";

import type { Team } from "@/lib/types";

interface TeamBadgeProps {
  team: Team;
  size?: number;
}

export function TeamBadge({ team, size = 44 }: TeamBadgeProps) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: team.colors.primary,
        borderWidth: 2,
        borderColor: team.colors.secondary,
      }}
      className="items-center justify-center"
    >
      <Text style={{ fontSize: size * 0.32 }} className="font-bold text-white">
        {team.abbreviation}
      </Text>
    </View>
  );
}
