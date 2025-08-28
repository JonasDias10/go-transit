import { useTheme } from "@/hooks/useTheme";
import { commonOptionStyles } from "@/utils/stackOptions";
import { Stack } from "expo-router";

export default function AdminLayout() {
  const { theme } = useTheme();

  const optionStyles = commonOptionStyles(theme);

  return (
    <Stack>
      <Stack.Screen options={{ headerShown: false, statusBarColor: theme.colors.surfaceVariant }} name="index" />
      <Stack.Screen
        name="buses"
        options={{
          title: "Ônibus",
          ...optionStyles,
        }}
      />
      <Stack.Screen
        name="stops"
        options={{
          title: "Paradas",
          ...optionStyles,
        }}
      />
      <Stack.Screen
        name="routes"
        options={{
          title: "Rotas",
          ...optionStyles,
        }}
      />
      <Stack.Screen
        name="users"
        options={{
          title: "Usuários",
          ...optionStyles,
        }}
      />
    </Stack>
  );
}
