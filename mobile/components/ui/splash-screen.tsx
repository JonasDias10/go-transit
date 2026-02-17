import { useEffect } from "react"
import { Image, View } from "react-native"
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated"

const AnimatedImage = Animated.createAnimatedComponent(Image)

export function SplashScreen() {
  const scale = useSharedValue(1)
  const opacity = useSharedValue(0.6)

  useEffect(() => {
    scale.value = withRepeat(
      withTiming(1.12, {
        duration: 900,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    )

    opacity.value = withRepeat(
      withTiming(1, {
        duration: 900,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    )
  }, [opacity, scale])

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    }
  })

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <AnimatedImage
        source={require("@/assets/icons/icon.png")}
        style={[{ width: 140, height: 140, marginBottom: 20 }, animatedStyle]}
        resizeMode="contain"
      />
    </View>
  )
}
