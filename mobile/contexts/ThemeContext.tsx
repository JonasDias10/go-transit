import { getAsyncStorage, setAsyncStorage } from "@/services/localStorageService";
import { createContext, useCallback, useEffect, useState } from "react";
import { MD3DarkTheme, MD3LightTheme, MD3Theme } from "react-native-paper";
import { ContextProps } from "./contextTypes";

const THEME_KEY = "theme";

export interface ThemeContextType {
  theme: MD3Theme;
  toggleTheme: VoidFunction;
  isDarkTheme: boolean;
}

export const ThemeContext = createContext<ThemeContextType | null>(null);

export const ThemeProvider: React.FC<ContextProps> = ({ children }) => {
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(false);

  const theme = isDarkTheme ? MD3DarkTheme : MD3LightTheme;

  const toggleTheme = useCallback(() => {
    setIsDarkTheme(!isDarkTheme);

    setAsyncStorage(THEME_KEY, String(!isDarkTheme)).catch((error) => console.error(error));
  }, [isDarkTheme]);

  useEffect(() => {
    const fetchStoredTheme = async () => {
      try {
        const storedTheme = await getAsyncStorage(THEME_KEY);
        setIsDarkTheme(storedTheme === "true");
      } catch (error) {
        console.error("Error fetching stored theme:", error);
      }
    };

    fetchStoredTheme();
  }, []);

  return <ThemeContext.Provider value={{ theme, toggleTheme, isDarkTheme }}>{children}</ThemeContext.Provider>;
};
