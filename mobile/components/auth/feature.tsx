import { MaterialCommunityIcons } from "@expo/vector-icons"
import { View } from "react-native"
import { Text } from "react-native-paper"

type Props = {
  icon: keyof typeof MaterialCommunityIcons.glyphMap
  title: string
  description: string
}

export function Feature({ icon, title, description }: Props) {
  return (
    <View
      style={{
        flexDirection: "row",
        gap: 16,
        padding: 16,
        borderRadius: 16,
        backgroundColor: "#F7F7F8",
        width: "100%",
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#232141",
        }}
      >
        <MaterialCommunityIcons name={icon} size={20} color="#fff" />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: "600", marginBottom: 4 }}>{title}</Text>

        <Text variant="bodySmall" style={{ opacity: 0.65, lineHeight: 18 }}>
          {description}
        </Text>
      </View>
    </View>
  )
}
