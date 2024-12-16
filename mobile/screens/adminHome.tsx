import React from "react";
import { Text } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";

export default function AdminHomeScreen() {
  return (
    <ThemedView style={{ padding: 10 }}>
      <Text variant="titleMedium" style={{ marginBottom: 10 }}>
        Admin Home
      </Text>
    </ThemedView>
  );
}
