import { useTheme } from "@/hooks"
import { Ionicons } from "@expo/vector-icons"
import { NativeStackHeaderProps } from "@react-navigation/native-stack"
import { Platform, StyleSheet, View } from "react-native"
import { IconButton, Text } from "react-native-paper"

const HEADER_HEIGHT = Platform.OS === "ios" ? 44 : 56

export function Header({ back, navigation, options }: NativeStackHeaderProps) {
  const { theme } = useTheme()

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.colors.primary,
          shadowColor: theme.colors.shadow,
        },
      ]}
    >
      <View style={styles.container}>
        {back && (
          <IconButton
            icon={() => <Ionicons name="chevron-back" size={26} color={theme.colors.onPrimary} />}
            onPress={navigation.goBack}
            style={styles.backBtn}
          />
        )}

        <Text variant="titleMedium" numberOfLines={1} style={{ color: theme.colors.onPrimary }}>
          {options.title}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    elevation: 4,
  },
  container: {
    height: HEADER_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 4,
  },
  backBtn: {
    margin: 0,
  },
})
