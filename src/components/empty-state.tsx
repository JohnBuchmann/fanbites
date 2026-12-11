import { Image, Text, View, type ImageSourcePropType } from "react-native";

interface EmptyStateProps {
  title: string;
  message: string;
  image?: ImageSourcePropType;
}

export function EmptyState({ title, message, image }: EmptyStateProps) {
  return (
    <View className="items-center gap-2 rounded-xl bg-card/50 px-6 py-10 mt-4">
      {image ? (
        <Image
          source={image}
          className="mb-2"
          style={[{ width: 180, height: 180 }]}
          resizeMode="contain"
        />
      ) : null}
      <Text className="text-center text-lg font-semibold text-white">
        {title}
      </Text>
      <Text className="text-center text-base text-muted">{message}</Text>
    </View>
  );
}
