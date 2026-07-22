import { Nullable } from "./app"

export type NearbyBus = {
  id: string
  name: string
  license_plate: string
  current_latitude: number
  current_longitude: number
  next_stop_id: Nullable<string>
  eta_to_next_stop_in_seconds: Nullable<number>
  on_route: boolean
  updated_at: Date
  distance_km: number
}

export type NearbyStop = {
  id: string
  name: string
  latitude: number
  longitude: number
  distance_km: number
}
