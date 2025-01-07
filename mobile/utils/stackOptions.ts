import { MD3Theme } from "react-native-paper";

export const commonOptionStyles = (theme: MD3Theme) => ({
  headerStyle: { backgroundColor: theme.colors.elevation.level2 },
  headerTitleStyle: { color: theme.colors.primary },
  headerTintColor: theme.colors.primary,
  headerTransparent: true,
  contentStyle: { paddingTop: 54 },
});
