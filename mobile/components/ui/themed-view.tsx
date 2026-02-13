import { useTheme } from "@/hooks"
import { View, type ViewProps } from "react-native"

export function ThemedView({ style, ...otherProps }: ViewProps) {
  const { theme } = useTheme()

  return <View style={[{ backgroundColor: theme.colors.background, flex: 1 }, style]} {...otherProps} />
}
