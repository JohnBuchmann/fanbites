import { Text, View, type ViewProps } from "react-native";

import { getLeague, LeagueId } from "@/lib/data/leagues";

interface LeagueBadgeProps extends ViewProps {
  league: LeagueId;
  size?: number;
}

export function LeagueBadge({
  league,
  size = 24,
  className,
  ...props
}: LeagueBadgeProps) {
  const metadata = getLeague(league);
  if (!metadata) return null;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
      }}
      className={`items-center justify-center border border-border bg-card ${className ?? ""}`}
      {...props}
    >
      <Text style={{ fontSize: size * 0.58 }}>{metadata.icon}</Text>
    </View>
  );
}
