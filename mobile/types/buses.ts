import { Nullable } from "./app"
import { LatLng } from "./latLng"

export type Review = {
  id: string
  user_id: string
  bus_id: string
  rating: number // From 1 to 5: 1 = Worst, 5 = Best
  comment: string // Optional, maximum 100 characters
  created_at: Date
}

export type ReviewInput = {
  id?: string
  user_id: string
  bus_id: string
  rating: number
  comment?: Nullable<string>
}

export type Bus = {
  id: string
  name: string
  seats: number
  taken_seats: number
  license_plate: string
  current_latitude: Nullable<number>
  current_longitude: Nullable<number>
  next_stop_id: Nullable<string>
  eta_to_next_stop_in_seconds: number
  on_route: boolean
  operating_route_id: Nullable<string>
  created_at: Date
  updated_at: Date
}

export type BusInput = {
  id?: string
  name: string
  seats: number
  license_plate: string
}

export type MoveBusInput = {
  busId: string
  currentPosition: LatLng
  nextStopId: Nullable<string>
  etaToNextStopInSeconds: number
  routeId: Nullable<string>
}

export type BusWithSchedules = Bus & {
  schedules: string[]
}

export type SeatsInput = {
  busId: string
  taken_seats: number
}
