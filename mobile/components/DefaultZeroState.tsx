import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { Text } from "react-native-paper";

type Props = {
  title: string | React.ReactNode;
  children?: React.ReactNode;
};

export function DefaultZeroState({ title, children }: Props) {
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 20 }}>
        <Ionicons name="sad-outline" size={64} color="black" />
        <Text variant="titleLarge">{title}</Text>
      </View>

      {children}
    </View>
  );
}
