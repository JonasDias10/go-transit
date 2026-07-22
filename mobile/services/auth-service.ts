import { supabase } from "@/lib/supabase"
import { AuthResponse } from "@/types/auth"
import {
  GoogleOneTapSignIn,
  isCancelledResponse,
  isNoSavedCredentialFoundResponse,
  isSuccessResponse,
} from "react-native-nitro-google-signin"
import { Platform } from "react-native"

GoogleOneTapSignIn.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID!,
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
})

export const signInWithGoogle = async (): Promise<AuthResponse | null> => {
  if (Platform.OS === "android") {
    await GoogleOneTapSignIn.checkPlayServices()
  }

  let response = await GoogleOneTapSignIn.signIn()

  if (isNoSavedCredentialFoundResponse(response)) {
    response = await GoogleOneTapSignIn.createAccount()
  }

  if (isNoSavedCredentialFoundResponse(response)) {
    response = await GoogleOneTapSignIn.presentExplicitSignIn()
  }

  if (isCancelledResponse(response)) return null

  if (!isSuccessResponse(response)) throw new Error("Authentication was not completed")

  const { idToken } = response.data

  if (!idToken) throw new Error("Failed to retrieve token from Google")

  const { error, data } = await supabase.auth.signInWithIdToken({
    provider: "google",
    token: idToken,
  })

  if (error) throw error

  return { user: data.session?.user ?? null, session: data.session }
}

export const signOut = async (): Promise<void> => {
  await GoogleOneTapSignIn.signOut()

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
