import { MD3Theme } from "react-native-paper";

export const commonOptionStyles = (theme: MD3Theme) => ({
  statusBarColor: theme.colors.surfaceVariant,
  headerStyle: { backgroundColor: theme.colors.surfaceVariant },
  headerTitleStyle: { color: theme.colors.primary },
  headerTintColor: theme.colors.primary,
  headerTransparent: true,
  contentStyle: { paddingTop: 54 },
});
