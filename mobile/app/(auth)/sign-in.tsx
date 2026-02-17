import { useAuth } from "@/auth/use-auth"
import { SignIn } from "@/components/auth"
import { SplashScreen } from "@/components/ui"
import { getAuthErrorMessageKey } from "@/utils/supabase-utils"
import { useMutation } from "@tanstack/react-query"
import { Redirect, useRouter } from "expo-router"
import * as WebBrowser from "expo-web-browser"
import { useCallback, useEffect } from "react"
import Toast from "react-native-toast-message"

WebBrowser.maybeCompleteAuthSession()

export default function SignInScreen() {
  const { authenticated, signInWithGoogle, loading } = useAuth()
  const { replace } = useRouter()

  const signInMutation = useMutation({
    mutationFn: signInWithGoogle,
    onSuccess: () => replace("/"),
    onError: (error) => {
      const authErrorMessage = getAuthErrorMessageKey(error)

      Toast.show({
        type: "error",
        text1: authErrorMessage,
      })
    },
  })

  const onSubmit = useCallback(() => {
    signInMutation.mutate()
  }, [signInMutation])

  useEffect(() => {
    WebBrowser.warmUpAsync()

    return () => {
      WebBrowser.coolDownAsync()
    }
  }, [])

  if (loading) return <SplashScreen />

  if (authenticated) return <Redirect href="/" />

  return <SignIn onSubmit={onSubmit} loading={signInMutation.isPending} />
}
