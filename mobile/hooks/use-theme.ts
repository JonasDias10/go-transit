import { ThemeContext } from "@/contexts"
import { useContext } from "react"

export const useTheme = () => {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error("useThemeContext must be used within a ThemeProvider")
  }

  return context
}
