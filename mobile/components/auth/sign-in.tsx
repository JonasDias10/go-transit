import { ThemedButton } from "@/components/ui/themed-button"
import { ThemedView } from "@/components/ui/themed-view"
import { MaterialCommunityIcons } from "@expo/vector-icons"
import { View } from "react-native"
import { Text } from "react-native-paper"
import { Feature } from "./feature"

type Props = {
  onSubmit: VoidFunction
  loading: boolean
}

export function SignIn({ onSubmit, loading }: Props) {
  return (
    <ThemedView style={{ flex: 1, padding: 24 }}>
      <View style={{ flex: 1, justifyContent: "space-between" }}>
        <View style={{ gap: 12 }}>
          <Text variant="headlineMedium" style={{ fontWeight: "700" }}>
            Bem-vindo ao GoTransit
          </Text>

          <Text variant="bodyLarge" style={{ opacity: 0.8 }}>
            Planeje suas rotas, acompanhe ônibus em tempo real e chegue ao seu destino com mais tranquilidade.
          </Text>
        </View>

        <View style={{ alignItems: "center", gap: 16 }}>
          <View
            style={{
              width: 140,
              height: 140,
              borderRadius: 70,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#2321411f",
            }}
          >
            <MaterialCommunityIcons name="bus-clock" size={72} color="#000000" />
          </View>

          <View style={{ gap: 16 }}>
            <Feature
              icon="map-marker-path"
              title="Rotas Inteligentes"
              description="Sugestões atualizadas para você chegar mais rápido."
            />

            <Feature
              icon="bus-marker"
              title="Ônibus em Tempo Real"
              description="Veja exatamente onde seu ônibus está."
            />

            <Feature
              icon="clock-outline"
              title="Menos Espera"
              description="Planeje melhor seu tempo e evite atrasos."
            />
          </View>
        </View>

        <ThemedButton
          onPress={onSubmit}
          mode="contained"
          loading={loading}
          icon="google"
          style={{
            borderRadius: 12,
            paddingVertical: 12,
          }}
        >
          Entrar com o Google
        </ThemedButton>
      </View>
    </ThemedView>
  )
}
