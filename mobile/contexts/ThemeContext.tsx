import { createContext, useState, ReactNode, useEffect } from "react";
import { MD3DarkTheme, MD3Theme, MD3LightTheme } from "react-native-paper";
import { setAsyncStorage, getAsyncStorage } from "@/services/localStorageService";

const THEME_KEY = "theme";

export interface ThemeContextType {
  theme: MD3Theme;
  toggleTheme: () => void;
  isDarkTheme: boolean;
}

export const ThemeContext = createContext<ThemeContextType | null>(null);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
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
