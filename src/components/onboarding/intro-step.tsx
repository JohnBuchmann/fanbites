import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Text, View } from "react-native";

const EXAMPLES: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  text: string;
}[] = [
  {
    icon: "basketball",
    text: "76ers: Opponent misses 2 straight free throws in the 2nd half — free Chick-fil-A nuggets.",
  },
  {
    icon: "football",
    text: "Chiefs: Team records a defensive sack — BOGO McDonald's Big Mac",
  },
  {
    icon: "hockey-sticks",
    text: "NJ Devils: Team scores first goal of the game — free Chick-fil-A entree",
  },
];

export function IntroStep() {
  return (
    <View className="flex-1 justify-center gap-8 px-6">
      <View className="gap-3">
        <Text className="text-3xl font-bold text-white">
          Big moments, free food.
        </Text>
        <Text className="text-base text-white/80">
          Follow your local pro teams. Wins, scoring milestones, defensive
          stands, opponent miscues. All kinds of in-game moments unlock food
          deals near you for participating teams and restaurants.
        </Text>
      </View>

      <View className="gap-4">
        {EXAMPLES.map((example) => (
          <View key={example.text} className="flex-row items-center gap-4">
            <View className="h-11 w-11 items-center justify-center rounded-full border border-border bg-card">
              <MaterialCommunityIcons
                name={example.icon}
                size={20}
                color="#FFC120"
              />
            </View>
            <Text className="flex-1 text-base text-white">{example.text}</Text>
          </View>
        ))}
      </View>

      <Text className="text-muted">
        Offers vary by team. Not all teams participate.
      </Text>
    </View>
  );
}
