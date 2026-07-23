import "@/tasks/location-task"
import { AuthProvider } from "@/auth/auth-provider"
import { AppUpdateDialog } from "@/components/app-update-dialog"
import { ErrorBoundary } from "@/components/ui/error-boundary"
import { BusTrackingProvider, ThemeProvider } from "@/contexts"
import { useTheme } from "@/hooks"
import { toastConfig } from "@/lib/toast-config"
import { TEN_SECONDS_MS } from "@/utils/times"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Slot } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { PaperProvider } from "react-native-paper"
import { SafeAreaView } from "react-native-safe-area-context"
import Toast from "react-native-toast-message"
import { TourGuideProvider } from "rn-tourguide"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      retryDelay: TEN_SECONDS_MS,
    },
  },
})

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <RootLayoutNav />
      </ThemeProvider>
    </QueryClientProvider>
  )
}

function RootLayoutNav() {
  const { theme } = useTheme()

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaperProvider theme={theme}>
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.primary }}>
          <ErrorBoundary>
            <AuthProvider>
              <BusTrackingProvider>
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
                  <StatusBar style="light" />

                  <AppUpdateDialog />

                  <Slot />
                </TourGuideProvider>
              </BusTrackingProvider>
            </AuthProvider>
          </ErrorBoundary>

          <Toast config={toastConfig} position="top" />
        </SafeAreaView>
      </PaperProvider>
    </GestureHandlerRootView>
  )
}
