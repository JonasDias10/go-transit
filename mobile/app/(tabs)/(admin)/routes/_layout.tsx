import { Header } from "@/components/navigation"
import { useTheme } from "@/hooks"
import { commonOptionStyles } from "@/utils/stack-options"
import { Stack } from "expo-router"

export default function RoutesLayout() {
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
          title: "Rotas",
          ...optionStyles,
        }}
        name="index"
      />

      <Stack.Screen
        name="new"
        options={{
          title: "Nova Rota",
          ...optionStyles,
        }}
      />

      <Stack.Screen
        name="[id]"
        options={{
          title: "Editar Rota",
          ...optionStyles,
        }}
      />
    </Stack>
  )
}
