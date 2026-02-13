import { ChildrenProps, Nullable } from "@/types/app"
import { createContext, useCallback, useState } from "react"
import { MD3LightTheme, MD3Theme } from "react-native-paper"

export type ThemeContextType = {
  theme: MD3Theme
  toggleTheme: VoidFunction
  isDarkTheme: boolean
}

export const ThemeContext = createContext<Nullable<ThemeContextType>>(null)

export const ThemeProvider: React.FC<ChildrenProps> = ({ children }) => {
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(false)

  const toggleTheme = useCallback(() => {
    setIsDarkTheme((prevTheme) => !prevTheme)
  }, [])

  return (
    <ThemeContext.Provider
      value={{
        theme: MD3LightTheme,
        toggleTheme,
        isDarkTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}
