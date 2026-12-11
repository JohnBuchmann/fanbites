import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet } from "react-native";

import { colors } from "@/lib/colors";

export function ScreenGradient() {
  return (
    <LinearGradient
      colors={[colors["background-highlight"], colors.background, colors.background]}
      locations={[0, 0.45, 1]}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    />
  );
}
