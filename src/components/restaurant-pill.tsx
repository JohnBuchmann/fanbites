import { Text } from "react-native";

import { colors } from "@/lib/colors";
import { getRestaurantBrand } from "@/lib/data/restaurants";

interface RestaurantPillProps {
  restaurant: string;
}

export function RestaurantPill({ restaurant }: RestaurantPillProps) {
  const brand = getRestaurantBrand(restaurant);

  return (
    <Text
      className="self-start rounded-md px-2 py-0.5 text-xs font-extrabold"
      style={{
        backgroundColor: brand?.colors.primary ?? colors.primary,
        color: brand?.colors.foreground ?? colors["primary-foreground"],
        overflow: "hidden",
      }}
    >
      {restaurant.toUpperCase()}
    </Text>
  );
}
