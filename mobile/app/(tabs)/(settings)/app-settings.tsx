import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { View } from "react-native";
import { Switch, Text } from "react-native-paper";

export default function AppSettingsScreen() {
  const { toggleTheme, isDarkTheme, theme } = useTheme();

  return (
    <ThemedView>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingHorizontal: 20,
          paddingVertical: 10,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <MaterialCommunityIcons
            name="theme-light-dark"
            size={24}
            color="black"
            style={{ color: theme.colors.primary, fontSize: 28 }}
          />
          <Text style={{ color: theme.colors.primary }} variant="titleMedium">
            Tema
          </Text>
        </View>
        <Switch value={isDarkTheme} onValueChange={toggleTheme} />
      </View>
    </ThemedView>
  );
}
