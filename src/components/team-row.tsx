import { Switch, Text, View } from "react-native";

import { Card } from "@/components/card";
import { LeagueBadge } from "@/components/league-badge";
import { TeamBadge } from "@/components/team-badge";
import type { PromoRule, Team } from "@/lib/types";

interface TeamRowProps {
  team: Team;
  selected: boolean;
  onToggle: () => void;
  rule?: PromoRule;
}

export function TeamRow({ team, selected, onToggle, rule }: TeamRowProps) {
  return (
    <Card size="sm" className="flex-row items-center gap-3">
      <View>
        <TeamBadge team={team} />
        <LeagueBadge
          league={team.league}
          size={18}
          className="absolute -bottom-1 -right-1"
        />
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="text-base font-semibold text-white">
          {team.city} {team.name}
        </Text>
        <Text className="text-xs text-muted" numberOfLines={2}>
          {rule
            ? `${rule.restaurant} — ${rule.reward}`
            : "No active promo this season"}
        </Text>
      </View>
      <Switch
        value={selected}
        onValueChange={onToggle}
        trackColor={{ false: "#2E2E34", true: "#F59E0B" }}
        thumbColor="#ffffff"
      />
    </Card>
  );
}
