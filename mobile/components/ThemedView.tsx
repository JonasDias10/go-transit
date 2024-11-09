import { useTheme } from "@/hooks/useTheme";
import { type ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function ThemedView({ style, ...otherProps }: ViewProps) {
  const { theme } = useTheme();

  return <SafeAreaView style={[{ backgroundColor: theme.colors.background, flex: 1 }, style]} {...otherProps} />;
}
