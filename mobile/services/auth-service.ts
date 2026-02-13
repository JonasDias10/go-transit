import { devEmail, devPassword } from "@/lib/config"
import { supabase } from "@/lib/supabase"
import { AuthResponse } from "@/types/auth"
import { parseUrlFragment } from "@/utils/supabase-utils"
import * as Linking from "expo-linking"
import * as WebBrowser from "expo-web-browser"

export const signInWithGoogle = async (): Promise<AuthResponse> => {
  const redirectUrl = Linking.createURL("(tabs)")

  const { error: signInError, data: signInData } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      queryParams: { prompt: "consent" },
      redirectTo: redirectUrl,
      skipBrowserRedirect: true,
    },
  })

  if (signInError) throw signInError
  if (!signInData?.url) throw new Error("Failed to get sign-in URL")

  const browserResponse = await WebBrowser.openAuthSessionAsync(signInData.url, redirectUrl, {
    showInRecents: true,
  })

  if (browserResponse.type !== "success") throw new Error("Authentication was not completed")

  const { access_token, refresh_token } = parseUrlFragment(browserResponse.url)

  if (!access_token || !refresh_token) throw new Error("Failed to retrieve tokens from URL")

  return setSession(access_token, refresh_token)
}

export const signOut = async (): Promise<void> => {
  const { error: signOutError } = await supabase.auth.signOut()

  if (signOutError) throw signOutError
}

export const getSession = async (): Promise<AuthResponse> => {
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession()

  if (sessionError) throw sessionError

  return { user: session?.user ?? null, session }
}

export const setSession = async (accessToken: string, refreshToken: string): Promise<AuthResponse> => {
  const { error: setSessionError, data: sessionData } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  })

  if (setSessionError) throw setSessionError

  return { user: sessionData.session?.user ?? null, session: sessionData.session }
}

export const signInWithPassword = async (): Promise<AuthResponse> => {
  const { data: signInData, error: authError } = await supabase.auth.signInWithPassword({
    email: devEmail,
    password: devPassword,
  })

  if (authError) throw authError

  return signInData
}
