import { Text } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";

export default function BusesScreen() {
  return (
    <ThemedView style={{ flex: 1, padding: 10 }}>
      <Text variant="titleMedium" style={{ marginBottom: 10 }}>
        Ônibus
      </Text>
    </ThemedView>
  );
}
