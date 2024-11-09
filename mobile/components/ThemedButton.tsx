import { useTheme } from "@/hooks/useTheme";
import { Button, ButtonProps } from "react-native-paper";

export function ThemedButton({ style, ...otherProps }: ButtonProps) {
  const { theme } = useTheme();

  return <Button style={[{ backgroundColor: theme.colors.onBackground }, style]} {...otherProps} />;
}
