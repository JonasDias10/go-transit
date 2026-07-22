import { useAuth } from "@/auth/use-auth"
import { reportBusLocationConfirmed, reportBusLocationError } from "@/services/bus-location-status"
import { moveBus, stopBus } from "@/services/bus-service"
import { getRouteStops } from "@/services/route-service"
import {
  BACKGROUND_SESSION_STORAGE_KEY,
  backgroundServiceOptions,
  BackgroundSession,
  locationTrackingTask,
} from "@/tasks/location-task"
import { Nullable } from "@/types/app"
import { Bus } from "@/types/buses"
import { RouteWithStartEnd } from "@/types/routes"
import { RouteStop } from "@/types/stops"
import { getDistanceFromLatLonInKm, LOCATION_PROXIMITY_BOUNDARY_KM } from "@/utils/location-utils"
import { FOUR_SECONDS_MS } from "@/utils/times"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useMutation, useQuery } from "@tanstack/react-query"
import * as Location from "expo-location"
import { useCallback, useEffect, useMemo, useRef } from "react"
import { AppState } from "react-native"
import BackgroundService from "react-native-background-actions"
import Toast from "react-native-toast-message"
import { useLocalStorage } from "./use-local-storage"
import { useModal } from "./use-modal"
import { useRouteTracker } from "./use-route-tracker"

export const DRIVE_SESSION_DATA_KEY = "drive-session-data"
export const CURRENT_STOP_INDEX_KEY = "current-stop-index"

export type DriveSessionData = {
  route: Nullable<RouteWithStartEnd>
  bus: Nullable<Bus>
}

const defaultSessionInfo: DriveSessionData = {
  route: null,
  bus: null,
}

export const useDriveSession = () => {
  const { location } = useAuth()

  const { onClearRoute, onFetchRoute, trackRoute } = useRouteTracker()

  const lastSentRef = useRef<number>(0)
  const sessionRef = useRef<BackgroundSession | null>(null)
  const startModal = useModal()
  const stopModal = useModal()

  const {
    value: currentStopIndex,
    setValue: setCurrentStopIndex,
    removeValue: removeCurrentStopIndex,
  } = useLocalStorage<number>({
    key: CURRENT_STOP_INDEX_KEY,
    defaultValue: 0,
  })

  const {
    value: selectedData,
    setValue: setSelectedData,
    removeValue: removeSelectedData,
  } = useLocalStorage<DriveSessionData>({
    key: DRIVE_SESSION_DATA_KEY,
    defaultValue: defaultSessionInfo,
  })

  const { data: routeStops = [] } = useQuery({
    queryKey: ["route-stops", selectedData.route?.id],
    queryFn: () => getRouteStops(String(selectedData.route?.id)),
    enabled: !!selectedData.route?.id,
  })

  const stopRouteMutation = useMutation({
    mutationFn: stopBus,
    onSuccess: () => {
      stopModal.closeModal()

      removeCurrentStopIndex()
      removeSelectedData()
      onClearRoute()

      Toast.show({
        type: "success",
        text1: "Rota Finalizada!",
        position: "top",
      })
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Erro ao finalizar a rota. Tente novamente.",
        position: "top",
      })
    },
  })

  const moveBusMutation = useMutation({
    mutationFn: moveBus,
    onSuccess: (updatedAt) => {
      reportBusLocationConfirmed(updatedAt)
    },
    onError: () => {
      reportBusLocationError()

      Toast.show({
        type: "error",
        text1: "Erro ao atualizar a localização do ônibus.",
        position: "top",
      })
    },
  })

  const isSessionInProgress = useMemo(() => !!selectedData.route && !!selectedData.bus, [selectedData])

  const nextStop: Nullable<RouteStop> = useMemo(
    () => routeStops?.[currentStopIndex] ?? null,
    [currentStopIndex, routeStops],
  )

  const startBackgroundLocation = useCallback(async (session: BackgroundSession) => {
    try {
      const { status: bgStatus } = await Location.getBackgroundPermissionsAsync()

      if (bgStatus !== "granted") {
        Toast.show({
          type: "error",
          text1: "Permissão de localização em segundo plano negada.",
          position: "top",
        })
        return
      }

      await AsyncStorage.setItem(BACKGROUND_SESSION_STORAGE_KEY, JSON.stringify(session))

      if (BackgroundService.isRunning()) {
        await BackgroundService.stop()
      }

      await BackgroundService.start(locationTrackingTask, backgroundServiceOptions)
    } catch {
      Toast.show({
        type: "error",
        text1: "Erro ao iniciar localização em segundo plano.",
        position: "top",
      })
    }
  }, [])

  const stopBackgroundLocation = useCallback(async () => {
    try {
      if (BackgroundService.isRunning()) {
        await BackgroundService.stop()
      }

      await AsyncStorage.removeItem(BACKGROUND_SESSION_STORAGE_KEY)
    } catch {
      Toast.show({
        type: "error",
        text1: "Erro ao parar localização em segundo plano.",
        position: "top",
      })
    }
  }, [])

  const onStartDriving = useCallback(
    (route: RouteWithStartEnd, bus: Bus) => {
      if (!location?.coords) return

      setSelectedData({ route, bus })

      startModal.closeModal()

      moveBusMutation.mutate({
        busId: bus.id,
        currentPosition: location?.coords,
        etaToNextStopInSeconds: trackRoute.durationInSeconds,
        nextStopId: nextStop?.id ?? null,
        routeId: route.id,
      })

      startBackgroundLocation({
        busId: bus.id,
        routeId: route.id,
        nextStopId: nextStop?.id ?? null,
        etaToNextStopInSeconds: trackRoute.durationInSeconds,
      })
    },
    [
      location?.coords,
      moveBusMutation,
      nextStop?.id,
      setSelectedData,
      startModal,
      startBackgroundLocation,
      trackRoute.durationInSeconds,
    ],
  )

  const toggleDriveSession = useCallback(() => {
    if (isSessionInProgress) {
      stopModal.openModal()
      return
    }

    startModal.openModal()
  }, [isSessionInProgress, startModal, stopModal])

  const onStopRoute = useCallback(async () => {
    if (!selectedData?.bus?.id) return

    await stopBackgroundLocation()

    stopRouteMutation.mutate(selectedData.bus.id)
  }, [selectedData?.bus?.id, stopBackgroundLocation, stopRouteMutation])

  const markStopsAsVisited = useCallback(() => {
    if (!location?.coords || !routeStops.length || currentStopIndex >= routeStops.length || !isSessionInProgress) return

    const upcomingStop = routeStops[currentStopIndex]

    const hasVisitedAnyStop =
      getDistanceFromLatLonInKm({
        loc1: location.coords,
        loc2: {
          latitude: upcomingStop.latitude,
          longitude: upcomingStop.longitude,
        },
      }) <= LOCATION_PROXIMITY_BOUNDARY_KM

    if (!hasVisitedAnyStop) return

    setCurrentStopIndex(currentStopIndex + 1)
  }, [currentStopIndex, isSessionInProgress, location?.coords, routeStops, setCurrentStopIndex])

  const sendBusPositionUpdate = useCallback(() => {
    if (!isSessionInProgress || !location?.coords) return

    const now = new Date().getTime()

    if (now - lastSentRef.current < FOUR_SECONDS_MS) return

    if (!selectedData.bus?.id || !location?.coords || !selectedData.route?.id) return

    lastSentRef.current = now

    moveBusMutation.mutate({
      busId: selectedData.bus.id,
      currentPosition: location.coords,
      etaToNextStopInSeconds: trackRoute.durationInSeconds,
      nextStopId: nextStop?.id ?? null,
      routeId: selectedData.route.id,
    })
  }, [isSessionInProgress, location?.coords, selectedData, moveBusMutation, trackRoute.durationInSeconds, nextStop?.id])

  useEffect(() => {
    if (!isSessionInProgress || !location?.coords || !nextStop) return

    onFetchRoute({
      begin: {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      },
      end: {
        latitude: nextStop.latitude,
        longitude: nextStop.longitude,
      },
      profile: "car",
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSessionInProgress, location?.coords, nextStop])

  useEffect(() => {
    sendBusPositionUpdate()

    markStopsAsVisited()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location?.coords, nextStop?.id])

  useEffect(() => {
    if (isSessionInProgress && routeStops.length > 0 && currentStopIndex >= routeStops.length) {
      Toast.show({
        type: "success",
        text1: "Parada final alcançada! Finalize a rota.",
        position: "top",
      })
    }
  }, [currentStopIndex, isSessionInProgress, routeStops.length])

  useEffect(() => {
    if (!isSessionInProgress || !selectedData.bus?.id || !selectedData.route?.id) return

    const session = {
      busId: selectedData.bus.id,
      routeId: selectedData.route.id,
      nextStopId: nextStop?.id ?? null,
      etaToNextStopInSeconds: trackRoute.durationInSeconds,
    } satisfies BackgroundSession

    sessionRef.current = session

    AsyncStorage.setItem(BACKGROUND_SESSION_STORAGE_KEY, JSON.stringify(session)).catch((error) => {
      console.error("[DriveSession] Failed to update background session:", error)
    })
  }, [isSessionInProgress, nextStop?.id, selectedData.bus?.id, selectedData.route?.id, trackRoute.durationInSeconds])

  useEffect(() => {
    if (!isSessionInProgress || !selectedData.bus?.id || !selectedData.route?.id) return

    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (!BackgroundService.isRunning() && nextAppState === "background" && sessionRef.current) {
        startBackgroundLocation(sessionRef.current)
      }
    })

    return () => subscription.remove()
  }, [isSessionInProgress, selectedData.bus?.id, selectedData.route?.id, startBackgroundLocation])

  return useMemo(
    () => ({
      selectedData,
      location,
      toggleDriveSession,
      onStartDriving,
      isSessionInProgress,
      stopModal,
      startModal,
      trackRoute,
      onStopRoute,
      isStoppingRoute: stopRouteMutation.isPending,
    }),
    [
      isSessionInProgress,
      location,
      onStartDriving,
      onStopRoute,
      selectedData,
      startModal,
      stopModal,
      stopRouteMutation.isPending,
      toggleDriveSession,
      trackRoute,
    ],
  )
}
