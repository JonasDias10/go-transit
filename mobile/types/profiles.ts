import { Nullable } from "./app"
import { RoleType } from "./roles"

export type Profile = {
  id: string
  name: Nullable<string>
  avatar_url: Nullable<string>
  tour_guide: Nullable<Record<string, boolean>>
  roles: RoleType[]
  driver_license: Nullable<string>
  blocked: boolean
  created_at: Date
  updated_at: Date
}

export type ProfileInput = {
  id: string
  name?: Nullable<string>
  avatar?: Nullable<string>
  tour_guide?: Nullable<Record<string, boolean>>
  driver_license?: Nullable<string>
  blocked?: boolean
}

export type ProfileAdminInput = ProfileInput & {
  roles?: RoleType[]
}
