import { Image, ScrollView, Text, View } from "react-native";

export function HowItWorksStep() {
  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="grow justify-center gap-8 px-6 py-6"
    >
      <Image
        source={require("@/assets/images/mascot/mascot-flag-basketball.png")}
        className="h-[225px] w-[225px] self-center"
        resizeMode="contain"
        accessible={false}
      />
      <View className="gap-3">
        <Text className="font-poster uppercase tracking-tight text-3xl text-white">
          Pick your local pro teams
        </Text>
        <Text className="text-base text-white/80">
          Food promos are tied to sports markets — you need to be in the right
          market to claim them.
        </Text>
      </View>

      <Text className="text-base text-white/80">
        <Text className="font-bold text-white">On the next screen,</Text> choose
        the pro sports teams in your market.
      </Text>
    </ScrollView>
  );
}
