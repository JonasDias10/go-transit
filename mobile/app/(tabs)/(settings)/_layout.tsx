import { useTheme } from "@/hooks/useTheme";
import { Stack } from "expo-router";

export default function SettingsLayout() {
  const { theme } = useTheme();

  const optionStyles = {
    headerStyle: { backgroundColor: theme.colors.background },
    headerTitleStyle: { color: theme.colors.primary },
    headerTintColor: theme.colors.primary,
  };

  return (
    <Stack>
      <Stack.Screen options={{ headerShown: false }} name="index" />
      <Stack.Screen
        name="app-settings"
        options={{
          title: "Meu App",
          ...optionStyles,
        }}
      />
      <Stack.Screen
        name="account"
        options={{
          title: "Minha Conta",
          ...optionStyles,
        }}
      />
      <Stack.Screen
        name="change-password"
        options={{
          title: "Alterar Senha",
          ...optionStyles,
        }}
      />
      <Stack.Screen
        name="bookmarks"
        options={{
          title: "Favoritos",
          ...optionStyles,
        }}
      />
    </Stack>
  );
}
