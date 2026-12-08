import { Text, View } from "react-native";

import { getRestaurantBrand } from "@/lib/data/restaurants";

interface RestaurantPillProps {
  restaurant: string;
}

export function RestaurantPill({ restaurant }: RestaurantPillProps) {
  const brand = getRestaurantBrand(restaurant);

  return (
    <View
      className="self-start rounded-md px-1.5 py-0.5"
      style={{ backgroundColor: brand?.colors.primary ?? "#FFC120" }}
    >
      <Text
        className="text-xs font-extrabold"
        style={{ color: brand?.colors.foreground ?? "#121212" }}
      >
        {restaurant.toUpperCase()}
      </Text>
    </View>
  );
}
