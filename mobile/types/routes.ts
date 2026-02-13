import { Nullable } from "./app"
import { Bus } from "./buses"
import { RouteStop } from "./stops"

export type Route = {
  id: string
  name: string
}

export type StopInput = {
  order_in_route: number
  stop_id: string
}

export type RouteScheduleInput = {
  id?: string
  bus_id: string
  stop_id: string
  scheduled_time: string
}

export type RouteInput = {
  id?: string
  name: string
  stops: Nullable<StopInput[]>
  buses: Nullable<string[]>
  schedules: RouteScheduleInput[]
}

export type RouteSchedule = {
  id: string
  bus_id: string
  route_id: string
  stop_id: string
  scheduled_time: string
}

export type RouteWithRelations = Route & {
  stops: RouteStop[]
  buses: Bus[]
  schedules: RouteSchedule[]
}

export type RouteWithStartEnd = Route & {
  start_stop: Nullable<RouteStop>
  end_stop: Nullable<RouteStop>
}
