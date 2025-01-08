import { getAsyncStorage, setAsyncStorage } from "@/services/localStorageService";
import { createContext, useEffect, useState } from "react";
import { MD3DarkTheme, MD3LightTheme, MD3Theme } from "react-native-paper";
import { ContextProps } from "./contextTypes";

const THEME_KEY = "theme";

export interface ThemeContextType {
  theme: MD3Theme;
  toggleTheme: () => void;
  isDarkTheme: boolean;
}

export const ThemeContext = createContext<ThemeContextType | null>(null);

export const ThemeProvider: React.FC<ContextProps> = ({ children }) => {
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(false);

  const theme = isDarkTheme ? MD3DarkTheme : MD3LightTheme;

  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme);

    setAsyncStorage(THEME_KEY, String(!isDarkTheme))
      .then(() => console.log("Theme saved"))
      .catch((error) => console.error(error));
  };

  useEffect(() => {
    getAsyncStorage(THEME_KEY)
      .then((value) => {
        const isDarkTheme = value === "true";
        setIsDarkTheme(isDarkTheme);
      })
      .catch((error) => console.error(error));
  });

  return <ThemeContext.Provider value={{ theme, toggleTheme, isDarkTheme }}>{children}</ThemeContext.Provider>;
};
