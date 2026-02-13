import { ChildrenProps, Nullable } from "@/types/app"
import { createContext } from "react"
import { useColorScheme } from "react-native"
import { MD3LightTheme, MD3Theme } from "react-native-paper"

export type ThemeContextType = {
  theme: MD3Theme
  isDarkTheme: boolean
}

export const ThemeContext = createContext<Nullable<ThemeContextType>>(null)

export const ThemeProvider: React.FC<ChildrenProps> = ({ children }) => {
  const theme = useColorScheme()

  return (
    <ThemeContext.Provider
      value={{
        theme: MD3LightTheme,
        isDarkTheme: theme === "dark",
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}
