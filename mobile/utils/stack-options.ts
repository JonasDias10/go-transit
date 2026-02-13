import { ScreenProps } from "expo-router"
import { MD3Theme } from "react-native-paper"

export const commonOptionStyles = (theme: MD3Theme): ScreenProps["options"] => ({
  headerStyle: { backgroundColor: theme.colors.surfaceVariant },
  headerTitleStyle: { color: theme.colors.primary },
  headerTintColor: theme.colors.primary,
})
