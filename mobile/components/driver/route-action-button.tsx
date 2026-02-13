import { useTheme } from "@/hooks"
import React, { useEffect, useRef } from "react"
import { Animated, Easing } from "react-native"
import { Button } from "react-native-paper"

type Props = {
  isSessionInProgress: boolean
  toggleDriveSession: VoidFunction
  isStoppingRoute: boolean
}

export function RouteActionButton({ isSessionInProgress, isStoppingRoute, toggleDriveSession }: Props) {
  const theme = useTheme()

  const scaleAnim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.01,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    )

    pulse.start()

    return () => pulse.stop()
  }, [scaleAnim])

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }],
        width: "100%",
      }}
    >
      <Button
        mode="elevated"
        elevation={1}
        style={{ width: "100%", borderRadius: 4, backgroundColor: theme.theme.colors.secondaryContainer }}
        textColor={isSessionInProgress ? theme.theme.colors.error : theme.theme.colors.primary}
        icon="directions"
        onPress={toggleDriveSession}
        loading={isStoppingRoute}
      >
        {isSessionInProgress ? "Finalizar Rota" : "Iniciar Rota"}
      </Button>
    </Animated.View>
  )
}
