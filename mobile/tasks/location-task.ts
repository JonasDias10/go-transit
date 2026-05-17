import { supabase } from "@/lib/supabase"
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

const POLL_INTERVAL_MS = 10_000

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

      const { error: updateError } = await supabase
        .from("buses")
        .update({
          current_latitude: coords.latitude,
          current_longitude: coords.longitude,
          eta_to_next_stop_in_seconds: Math.round(session.etaToNextStopInSeconds),
          next_stop_id: session.nextStopId,
          on_route: true,
          operating_route_id: session.routeId,
        })
        .eq("id", session.busId)

      if (updateError) throw updateError

      console.log("[BG] Location updated")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error"
      console.error("[BG] Error:", message)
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
