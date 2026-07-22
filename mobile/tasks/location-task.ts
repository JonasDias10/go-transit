import { reportBusLocationConfirmed, reportBusLocationError } from "@/services/bus-location-status"
import { moveBus } from "@/services/bus-service"
import { FOUR_SECONDS_MS } from "@/utils/times"
import AsyncStorage from "@react-native-async-storage/async-storage"
import * as Location from "expo-location"
import BackgroundService from "react-native-background-actions"

export const BACKGROUND_SESSION_STORAGE_KEY = "@go-transit:background-session"

export type BackgroundSession = {
  busId: string
  routeId: string
  nextStopId: string | null
  etaToNextStopInSeconds: number
}

const POLL_INTERVAL_MS = FOUR_SECONDS_MS

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export const locationTrackingTask = async (_taskData: unknown): Promise<void> => {
  while (BackgroundService.isRunning()) {
    try {
      const sessionRaw = await AsyncStorage.getItem(BACKGROUND_SESSION_STORAGE_KEY)

      if (!sessionRaw) {
        await sleep(POLL_INTERVAL_MS)
        continue
      }

      const session: BackgroundSession = JSON.parse(sessionRaw)

      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      })

      const updatedAt = await moveBus({
        busId: session.busId,
        currentPosition: coords,
        etaToNextStopInSeconds: session.etaToNextStopInSeconds,
        nextStopId: session.nextStopId,
        routeId: session.routeId,
      })

      reportBusLocationConfirmed(updatedAt)

      console.log("[BG] Location updated")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error"
      console.error("[BG] Error:", message)

      reportBusLocationError()
    }

    await sleep(POLL_INTERVAL_MS)
  }
}

export const backgroundServiceOptions = {
  taskName: "GoTransit",
  taskTitle: "GoTransit",
  taskDesc: "Transmitindo localização em tempo real.",
  taskIcon: { name: "ic_launcher", type: "mipmap" as const },
  color: "#232141",
  foregroundServiceType: ["location"] as "location"[],
}
