import { Nullable } from "./app"
import { BusWithSchedules } from "./buses"
import { Stop } from "./stops"

export type Bookmark = {
  id: string
  user_id: string
  bus?: Nullable<BusWithSchedules>
  stop?: Nullable<Stop>
  created_at: Date
}

export type BookmarkInput = {
  user_id: string
  bus_id?: Nullable<string>
  stop_id?: Nullable<string>
}

export type BookmarkTargets = {
  busIds: Set<string>
  stopIds: Set<string>
}
