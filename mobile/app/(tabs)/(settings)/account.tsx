import { useAuth } from "@/auth/use-auth"
import { ThemedView } from "@/components/ui/themed-view"
import { useTheme } from "@/hooks"
import { useRouter } from "expo-router"
import { Avatar, Card, List } from "react-native-paper"

export default function AccountScreen() {
  const { theme } = useTheme()
  const { signOut, profile, user } = useAuth()

  const { push } = useRouter()

  return (
    <ThemedView>
      <Card.Title
        title={user?.email || profile?.name || "Usuário"}
        subtitle={profile?.name || "Usuário"}
        left={(props) => <Avatar.Text {...props} label={profile?.name ? profile.name.charAt(0) : "U"} />}
        style={{
          borderWidth: 1,
          marginHorizontal: 10,
          borderColor: theme.colors.primary,
          borderRadius: 10,
          marginTop: 10,
        }}
      />

      <List.Section>
        <List.Item
          title="Meus Perfil"
          left={(props) => <List.Icon {...props} icon="account-edit" />}
          right={(props) => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => push("/(tabs)/(settings)/profile")}
        />

        <List.Item
          title="Sair"
          left={(props) => <List.Icon {...props} icon="logout" />}
          right={(props) => <List.Icon {...props} icon="chevron-right" />}
          onPress={signOut}
        />
      </List.Section>
    </ThemedView>
  )
}
