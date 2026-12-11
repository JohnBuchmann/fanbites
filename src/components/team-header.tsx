import { Text, View } from "react-native";

import { TeamBadge } from "@/components/team-badge";
import type { Team } from "@/lib/types";

interface TeamHeaderProps {
  team: Team;
}

export function TeamHeader({ team }: TeamHeaderProps) {
  return (
    <View className="flex-row items-center gap-3">
      <TeamBadge team={team} size={56} />
      <View className="flex-1 gap-2">
        <Text className="font-poster tracking-tight text-2xl text-white uppercase">
          {team.city} {team.name}
        </Text>
      </View>
    </View>
  );
}
