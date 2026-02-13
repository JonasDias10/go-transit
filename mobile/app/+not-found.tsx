import { MaterialCommunityIcons } from "@expo/vector-icons"
import { Link, Stack } from "expo-router"
import React from "react"
import { StyleSheet, View } from "react-native"
import { Button, Text } from "react-native-paper"

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Página não encontrada" }} />

      <View style={styles.container}>
        <MaterialCommunityIcons name="map-marker-question-outline" size={64} color="#232141" style={styles.icon} />

        <Text style={styles.title}>Opa! Essa página não existe</Text>

        <Text style={styles.description}>
          A página que você tentou acessar não foi encontrada ou pode ter sido removida.
        </Text>

        <Link href="/" asChild>
          <Button mode="contained" style={styles.button} contentStyle={styles.buttonContent}>
            Voltar ao Início
          </Button>
        </Link>
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  icon: {
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 8,
  },
  description: {
    textAlign: "center",
    opacity: 0.7,
    marginBottom: 24,
  },
  button: {
    borderRadius: 10,
    backgroundColor: "#000000",
  },
  buttonContent: {
    paddingHorizontal: 24,
    paddingVertical: 6,
  },
})
