import { Nullable, NullableAndOptional, Optional, PromiseFn } from "@/types/app"
import { BookmarkTargets } from "@/types/bookmark"
import { Profile } from "@/types/profiles"
import { Session, User } from "@supabase/supabase-js"
import * as Location from "expo-location"
import { createContext } from "react"

export type AuthContextType = {
  authenticated: boolean
  user: Nullable<User>
  profile: NullableAndOptional<Profile>
  session: Nullable<Session>
  loading: boolean
  isAdmin: boolean
  isDriver: boolean
  bookmarks: BookmarkTargets
  location: Nullable<Location.LocationObject>
  signInWithGoogle: PromiseFn<void>
  signOut: PromiseFn<void>
}

export const AuthContext = createContext<Optional<AuthContextType>>(undefined)
