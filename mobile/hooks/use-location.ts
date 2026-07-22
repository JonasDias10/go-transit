import { Nullable } from "@/types/app"
import { FOUR_SECONDS_MS } from "@/utils/times"
import * as IntentLauncher from "expo-intent-launcher"
import * as Location from "expo-location"
import { useCallback, useEffect, useRef, useState } from "react"
import { Platform } from "react-native"
import Toast from "react-native-toast-message"

type UserLocationOptions = {
  timeInterval?: number
  distanceIntervalInMeters?: number
  accuracy?: Location.Accuracy
  enableHighAccuracy?: boolean
}

const defaultLocation: Location.LocationObject = {
  mocked: false,
  coords: {
    latitude: 0,
    longitude: 0,
    altitude: 0,
    accuracy: 0,
    altitudeAccuracy: 0,
    heading: 0,
    speed: 0,
  },
  timestamp: 0,
}

export const useLocation = (
  options: UserLocationOptions = {
    accuracy: Location.Accuracy.BestForNavigation,
    distanceIntervalInMeters: 10,
    enableHighAccuracy: false,
    timeInterval: FOUR_SECONDS_MS,
  },
) => {
  const { accuracy, distanceIntervalInMeters, enableHighAccuracy, timeInterval } = options

  const [location, setLocation] = useState<Location.LocationObject>(defaultLocation)

  const subscriptionRef = useRef<Nullable<Location.LocationSubscription>>(null)

  const handleError = useCallback((error: unknown) => {
    const errorMessage = error instanceof Error ? error.message : "Erro desconhecido ao obter a localização."

    Toast.show({
      type: "error",
      text1: errorMessage,
      position: "top",
    })
  }, [])

  const stopLocationTracking = useCallback(() => {
    subscriptionRef?.current?.remove()
    subscriptionRef.current = null
  }, [])

  const startLocationTracking = useCallback(async () => {
    try {
      const { status: foregroundPermissionStatus } = await Location.requestForegroundPermissionsAsync()

      if (foregroundPermissionStatus !== "granted") {
        return Toast.show({
          type: "error",
          text1: "Permissão para acessar a localização foi negada.",
          position: "top",
        })
      }

      const { status: backgroundPermissionStatus } = await Location.requestBackgroundPermissionsAsync()

      if (backgroundPermissionStatus !== "granted") {
        Toast.show({
          type: "error",
          text1: "Permissão para acessar a localização em segundo plano foi negada.",
          position: "top",
        })
      }

      if (Platform.OS === "android") {
        await IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, {
          data: "package:com.gotransit",
        })
      }

      const lastKnownLocation = await Location.getLastKnownPositionAsync({
        requiredAccuracy: enableHighAccuracy ? accuracy : undefined,
      })

      if (lastKnownLocation) {
        setLocation(lastKnownLocation)
      }

      subscriptionRef.current = await Location.watchPositionAsync(
        {
          accuracy,
          distanceInterval: distanceIntervalInMeters,
          timeInterval,
          mayShowUserSettingsDialog: true,
        },
        (newLocation) => setLocation(newLocation),
      )
    } catch (error) {
      handleError(error)
    }
  }, [accuracy, distanceIntervalInMeters, enableHighAccuracy, handleError, timeInterval])

  useEffect(() => {
    startLocationTracking()

    return () => {
      stopLocationTracking()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { location }
}
