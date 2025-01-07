import { useEffect } from "react";
import { Slot } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PaperProvider } from "react-native-paper";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { useFonts } from "expo-font";
import { hideAsync as SplashScreen } from "expo-splash-screen";
import { AuthProvider } from "@/contexts/AuthContext";
import { useTheme } from "@/hooks/useTheme";
import { ErrorBoundaryComponent } from "@/components/ErrorComponent";
import { BookmarkProvider } from "@/contexts/BookmarkContext";
import { StopProvider } from "@/contexts/StopContext";
import { BusProvider } from "@/contexts/BusContext";
import { toastConfig } from "@/utils/toastConfig";

import Toast from "react-native-toast-message";
import { RouteProvider } from "@/contexts/RouteContext";

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen();
    }
  }, [loaded]);

  if (!loaded) return null;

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
      <ErrorBoundaryComponent>
        <AuthProvider>
          <RouteProvider>
            <BusProvider>
              <StopProvider>
                <BookmarkProvider>
                  <Slot />
                </BookmarkProvider>
              </StopProvider>
            </BusProvider>
          </RouteProvider>
        </AuthProvider>
      </ErrorBoundaryComponent>

      <Toast config={toastConfig} position="bottom" />
    </PaperProvider>
  );
}
