import { Header } from "@/components/navigation"
import { useTheme } from "@/hooks"
import { commonOptionStyles } from "@/utils/stack-options"
import { Stack } from "expo-router"

export default function AdminLayout() {
  const { theme, isDarkTheme } = useTheme()

  const optionStyles = commonOptionStyles(theme)

  return (
    <Stack
      screenOptions={{
        header: Header,
        statusBarStyle: isDarkTheme ? "light" : "dark",
      }}
    >
      <Stack.Screen options={{ headerShown: false }} name="index" />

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
          headerShown: false,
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
  )
}
