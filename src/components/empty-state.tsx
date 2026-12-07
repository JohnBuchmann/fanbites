import { Image, Text, View, type ImageSourcePropType } from "react-native";

interface EmptyStateProps {
  title: string;
  message: string;
  image?: ImageSourcePropType;
}

export function EmptyState({ title, message, image }: EmptyStateProps) {
  return (
    <View className="items-center gap-2 rounded-xl border border-dashed border-border px-6 py-10">
      {image ? (
        <Image
          source={image}
          className="mb-2"
          style={[{ width: 224, height: 126, opacity: 0.5 }]}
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
