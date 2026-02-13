import { Header } from "@/components/navigation"
import { useTheme } from "@/hooks"
import { commonOptionStyles } from "@/utils/stack-options"
import { Stack } from "expo-router"

export default function SettingsLayout() {
  const { theme, isDarkTheme } = useTheme()

  const optionStyles = commonOptionStyles(theme)

  return (
    <Stack
      screenOptions={{
        header: Header,
        statusBarStyle: isDarkTheme ? "light" : "dark",
      }}
    >
      <Stack.Screen
        options={{
          headerShown: false,
        }}
        name="index"
      />

      <Stack.Screen
        name="account"
        options={{
          title: "Minha Conta",
          ...optionStyles,
        }}
      />

      <Stack.Screen
        name="profile"
        options={{
          title: "Minha Perfil",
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
  )
}
