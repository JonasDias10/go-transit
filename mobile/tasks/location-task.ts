import { supabase } from "@/lib/supabase"
import AsyncStorage from "@react-native-async-storage/async-storage"
import * as Location from "expo-location"
import * as TaskManager from "expo-task-manager"

export const BACKGROUND_LOCATION_TASK = "background-location-task"
export const BACKGROUND_SESSION_STORAGE_KEY = "@go-transit:background-session"

export type BackgroundSession = {
  busId: string
  routeId: string
  nextStopId: string | null
  etaToNextStopInSeconds: number
}

type TaskBodyType = {
  locations: Location.LocationObject[]
}

TaskManager.defineTask(
  BACKGROUND_LOCATION_TASK,
  async ({ data, error }: TaskManager.TaskManagerTaskBody<TaskBodyType>) => {
    try {
      if (error) throw error

      const location = data?.locations?.[0]

      if (!location?.coords) throw new Error("No location coordinates found in background task data.")

      const sessionStr = await AsyncStorage.getItem(BACKGROUND_SESSION_STORAGE_KEY)

      if (!sessionStr) throw new Error("No background session data found in storage.")

      const session: BackgroundSession = JSON.parse(sessionStr)

      if (!session.busId || !session.routeId) throw new Error("Invalid background session data.")

      await supabase
        .from("buses")
        .update({
          current_latitude: location.coords.latitude,
          current_longitude: location.coords.longitude,
          eta_to_next_stop_in_seconds: session.etaToNextStopInSeconds,
          next_stop_id: session.nextStopId,
          on_route: true,
          operating_route_id: session.routeId,
        })
        .eq("id", session.busId)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error in background location task."

      console.error(`Error in background location task: ${message}`)
    }
  },
)
