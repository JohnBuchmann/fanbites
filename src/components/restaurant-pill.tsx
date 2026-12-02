import { Text, View } from "react-native";

import { getRestaurantBrand } from "@/lib/data/restaurants";

interface RestaurantPillProps {
  restaurant: string;
}

export function RestaurantPill({ restaurant }: RestaurantPillProps) {
  const brand = getRestaurantBrand(restaurant);

  return (
    <View
      className="self-start rounded-md px-2.5 py-1"
      style={{ backgroundColor: brand?.colors.primary ?? "#F59E0B" }}
    >
      <Text
        className="text-xs font-extrabold uppercase tracking-wide"
        style={{ color: brand?.colors.foreground ?? "#121212" }}
      >
        {restaurant}
      </Text>
    </View>
  );
}
