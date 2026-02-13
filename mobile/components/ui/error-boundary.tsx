import { useMutation } from "@tanstack/react-query"
import { useCallback } from "react"
import { View } from "react-native"
import RNErrorBoundary from "react-native-error-boundary"
import { Text } from "react-native-paper"

type Props = {
  children: JSX.Element
}

export function ErrorBoundary({ children }: Props) {
  const logMutation = useMutation({
    mutationFn: (data: { error: string; stackTrace: string }) => {
      // Implement your logging service here
      // For example, sending the error to a remote logging server
      return Promise.resolve()
    },
  })

  const Fallback = () => (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 20,
      }}
    >
      <View style={{ alignItems: "center" }}>
        <Text variant="titleLarge">Algo não ocorreu corretamente!</Text>
        <Text variant="bodyLarge">Por favor, tente novamente mais tarde.</Text>
      </View>
    </View>
  )

  const errorHandler = useCallback(
    (error: Error, stackTrace: string) => {
      logMutation.mutate({ error: error.message, stackTrace })
    },
    [logMutation],
  )

  return (
    <RNErrorBoundary FallbackComponent={Fallback} onError={errorHandler}>
      {children}
    </RNErrorBoundary>
  )
}
