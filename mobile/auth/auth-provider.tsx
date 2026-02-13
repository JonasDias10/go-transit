import { useLocation } from "@/hooks"
import { isDevelopment } from "@/lib/config"
import { supabase } from "@/lib/supabase"
import * as AuthService from "@/services/auth-service"
import { getUserBookmarkTargets } from "@/services/bookmark-service"
import { myProfile } from "@/services/profile-service"
import { ChildrenProps, Nullable } from "@/types/app"
import { ROLES } from "@/types/roles"
import { THREE_HUNDRED_MS } from "@/utils/times"
import { Session, User } from "@supabase/supabase-js"
import { useQuery } from "@tanstack/react-query"
import { useCallback, useEffect, useMemo, useState } from "react"
import { AuthContext } from "./auth-context"

export const AuthProvider: React.FC<ChildrenProps> = ({ children }) => {
  const [user, setUser] = useState<Nullable<User>>(null)
  const [session, setSession] = useState<Nullable<Session>>(null)
  const [loading, setLoading] = useState<boolean>(true)

  const { data: profile, isLoading: loadingProfile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => myProfile(String(user?.id)),
    enabled: !!user?.id,
  })

  const { data: bookmarks } = useQuery({
    queryKey: ["bookmarks", user?.id],
    initialData: {
      busIds: new Set<string>(),
      stopIds: new Set<string>(),
    },
    queryFn: () => getUserBookmarkTargets(String(user?.id)),
    enabled: !!user?.id,
  })

  const signInWithGoogle = useCallback(async (): Promise<void> => {
    try {
      if (isDevelopment) {
        const { user: devUser, session: devSession } = await AuthService.signInWithPassword()
        setUser(devUser)
        setSession(devSession)
        return
      }

      const { session: currentSession, user: currentUser } = await AuthService.signInWithGoogle()

      setUser(currentUser)
      setSession(currentSession)

      await new Promise((resolve) => setTimeout(resolve, THREE_HUNDRED_MS))
    } catch (error) {
      throw error
    }
  }, [])

  const signOut = useCallback(async (): Promise<void> => {
    try {
      await AuthService.signOut()

      setUser(null)
      setSession(null)
    } catch (error) {
      throw error
    }
  }, [])

  const { location } = useLocation()

  useEffect(() => {
    if (profile?.blocked) signOut()
  }, [profile?.blocked, signOut])

  const checkUserSession = useCallback(async () => {
    if (user) return

    try {
      setLoading(true)

      const { session: currentSession, user: currentUser } = await AuthService.getSession()

      setUser(currentUser)
      setSession(currentSession)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    checkUserSession()
  }, [checkUserSession])

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_, currentSession) => {
      setUser(currentSession?.user ?? null)
      setSession(currentSession ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading: loading || loadingProfile,
      session,
      authenticated: !!user,
      profile,
      isAdmin: profile?.roles.some((role) => role === ROLES.ADMIN) ?? false,
      isDriver: profile?.roles.some((role) => role === ROLES.DRIVER) ?? false,
      bookmarks,
      location,
      signOut,
      signInWithGoogle,
    }),
    [user, loading, loadingProfile, session, profile, bookmarks, location, signOut, signInWithGoogle],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
