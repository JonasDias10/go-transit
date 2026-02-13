export type Stop = {
  id: string
  name: string
  latitude: number
  longitude: number
  created_at: Date
}

export type StopInput = {
  id?: string
  name: string
  latitude: number
  longitude: number
}

export type RouteStop = Stop & {
  order_in_route: number
  scheduled_times: string[]
}
