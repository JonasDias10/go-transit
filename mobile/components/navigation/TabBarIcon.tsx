import { useTheme } from "@/hooks/useTheme";
import { type IconProps } from "@expo/vector-icons/build/createIconSet";
import Ionicons from "@expo/vector-icons/Ionicons";
import { type ComponentProps } from "react";

export function TabBarIcon({ style, ...others }: IconProps<ComponentProps<typeof Ionicons>["name"]>) {
  const { theme } = useTheme();

  return <Ionicons size={28} style={[{ color: theme.colors.primary }, style]} {...others} />;
}
