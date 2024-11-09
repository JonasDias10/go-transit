import { Slot } from "expo-router";
import { PaperProvider } from "react-native-paper";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { useFonts } from "expo-font";
import { useEffect } from "react";
import { hideAsync as SplashScreen } from "expo-splash-screen";
import { AuthProvider } from "@/contexts/AuthContext";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useTheme } from "@/hooks/useTheme";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { ErrorBoundaryComponent } from "@/components/ErrorComponent";
import { BookmarkProvider } from "@/contexts/BookmarkContext";
import { StopProvider } from "@/contexts/StopContext";

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ThemeProvider>
      <SafeAreaProvider>
        <RootLayoutNav />
      </SafeAreaProvider>
    </ThemeProvider>
  );
}

function RootLayoutNav() {
  const { theme } = useTheme();

  return (
    <PaperProvider theme={theme}>
      <NotificationProvider>
        <AuthProvider>
          <StopProvider>
            <BookmarkProvider>
              <ErrorBoundaryComponent>
                <Slot />
              </ErrorBoundaryComponent>
            </BookmarkProvider>
          </StopProvider>
        </AuthProvider>
      </NotificationProvider>
    </PaperProvider>
  );
}
