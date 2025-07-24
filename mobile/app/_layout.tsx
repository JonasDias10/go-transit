import { ErrorBoundaryComponent } from "@/components/ErrorComponent";
import { AuthProvider } from "@/contexts/AuthContext";
import { BookmarkProvider } from "@/contexts/BookmarkContext";
import { BusProvider } from "@/contexts/BusContext";
import { StopProvider } from "@/contexts/StopContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { useTheme } from "@/hooks/useTheme";
import { toastConfig } from "@/utils/toastConfig";
import { useFonts } from "expo-font";
import { Slot } from "expo-router";
import { hideAsync as SplashScreen } from "expo-splash-screen";
import { useEffect } from "react";
import { PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { RouteProvider } from "@/contexts/RouteContext";
import { TEN_SECONDS_MS } from "@/utils/times";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Toast from "react-native-toast-message";
import { TourGuideProvider } from "rn-tourguide";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      retryDelay: TEN_SECONDS_MS,
    },
  },
});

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
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <SafeAreaProvider>
          <RootLayoutNav />
        </SafeAreaProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

function RootLayoutNav() {
  const { theme } = useTheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaperProvider theme={theme}>
        <ErrorBoundaryComponent>
          <AuthProvider>
            <RouteProvider>
              <BusProvider>
                <StopProvider>
                  <BookmarkProvider>
                    <TourGuideProvider
                      preventOutsideInteraction
                      labels={{
                        finish: "Finalizar",
                        next: "Próximo",
                        previous: "Anterior",
                        skip: "Pular",
                      }}
                      backdropColor={theme.colors.backdrop}
                    >
                      <Slot />
                    </TourGuideProvider>
                  </BookmarkProvider>
                </StopProvider>
              </BusProvider>
            </RouteProvider>
          </AuthProvider>
        </ErrorBoundaryComponent>

        <Toast config={toastConfig} position="top" />
      </PaperProvider>
    </GestureHandlerRootView>
  );
}
