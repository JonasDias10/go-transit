import { Text } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";

export default function StopsScreen() {
  return (
    <ThemedView style={{ flex: 1, padding: 10 }}>
      <Text variant="titleMedium" style={{ marginBottom: 10 }}>
        Paradas
      </Text>
    </ThemedView>
  );
}
