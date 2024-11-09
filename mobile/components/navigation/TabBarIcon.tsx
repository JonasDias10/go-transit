import { type IconProps } from "@expo/vector-icons/build/createIconSet";
import { type ComponentProps } from "react";
import { useTheme } from "@/hooks/useTheme";
import Ionicons from "@expo/vector-icons/Ionicons";

export function TabBarIcon({ style, ...others }: IconProps<ComponentProps<typeof Ionicons>["name"]>) {
  const { theme } = useTheme();

  return <Ionicons size={28} style={[{ color: theme.colors.primary }, style]} {...others} />;
}
