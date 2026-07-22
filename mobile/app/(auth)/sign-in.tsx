import { useAuth } from "@/auth/use-auth"
import { SignIn } from "@/components/auth"
import { SplashScreen } from "@/components/ui"
import { getAuthErrorMessageKey } from "@/utils/supabase-utils"
import { useMutation } from "@tanstack/react-query"
import { Redirect } from "expo-router"
import { useCallback } from "react"
import Toast from "react-native-toast-message"

export default function SignInScreen() {
  const { authenticated, signInWithGoogle, loading } = useAuth()

  const signInMutation = useMutation({
    mutationFn: signInWithGoogle,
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

  if (loading) return <SplashScreen />

  if (authenticated) return <Redirect href="/" />

  return <SignIn onSubmit={onSubmit} loading={signInMutation.isPending} />
}
