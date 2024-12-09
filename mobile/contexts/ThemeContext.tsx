import { createContext, useState, useEffect } from "react";
import { MD3DarkTheme, MD3Theme, MD3LightTheme } from "react-native-paper";
import { setAsyncStorage, getAsyncStorage } from "@/services/localStorageService";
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
