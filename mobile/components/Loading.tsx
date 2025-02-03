import { useTheme } from "@/hooks/useTheme";
import { View } from "react-native";
import { ActivityIndicator } from "react-native-paper";

export function Loading() {
  const { theme } = useTheme();

  return (
    <View
      style={{
        backgroundColor: theme.colors.background,
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <ActivityIndicator size="large" />
    </View>
  );
}
