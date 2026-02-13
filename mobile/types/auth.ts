import { Session, User } from "@supabase/supabase-js"
import { Nullable } from "./app"

export type AuthResponse = {
  user: Nullable<User>
  session: Nullable<Session>
}

export type CursorPaginationResponse<T, C> = {
  data: T[]
  nextCursor: Nullable<C>
}
