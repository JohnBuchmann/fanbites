import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Image, ScrollView, Text, View } from "react-native";

import { colors } from "@/lib/colors";

const EXAMPLES: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  text: string;
}[] = [
  {
    icon: "basketball",
    text: "76ers: Two missed free throws from opponent → free Chick-fil-A nuggets",
  },
  {
    icon: "football",
    text: "A defensive sack → BOGO McDonald’s Big Mac",
  },
  {
    icon: "hockey-sticks",
    text: "First goal → free Chick-fil-A entrée",
  },
];

export function IntroStep() {
  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="grow justify-center gap-8 px-6 py-6"
    >
      <Image
        source={require("@/assets/images/mascot/mascot-phone-burger.png")}
        className="h-[225px] w-[225px] self-center"
        resizeMode="contain"
        accessible={false}
      />
      <View className="gap-3">
        <Text className="font-poster uppercase tracking-tight text-3xl text-white">
          Get alerted when your teams unlock free food
        </Text>
        <Text className="text-base text-white/80">
          Follow your local NBA, NHL, NFL, and MLB teams. Here’s what can unlock
          an offer:
        </Text>
      </View>

      <View className="gap-4">
        {EXAMPLES.map((example) => (
          <View key={example.text} className="flex-row items-center gap-4">
            <View className="h-11 w-11 items-center justify-center rounded-full border border-border bg-card">
              <MaterialCommunityIcons
                name={example.icon}
                size={20}
                color={colors.primary}
              />
            </View>
            <Text className="flex-1 text-base text-white">{example.text}</Text>
          </View>
        ))}
      </View>

      <Text className="text-sm text-muted">
        Offers vary by team. Not all teams participate.
      </Text>
    </ScrollView>
  );
}
