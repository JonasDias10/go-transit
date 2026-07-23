import { useAuth } from "@/auth/use-auth"
import { ThemedView } from "@/components/ui/themed-view"
import { useTheme } from "@/hooks"
import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { ActivityIndicator, Avatar, Card, List } from "react-native-paper"

export default function AccountScreen() {
  const { theme } = useTheme()
  const { signOut, profile, user } = useAuth()

  const { push } = useRouter()

  const signOutMutation = useMutation({
    mutationFn: signOut,
  })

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
          title="Meu Perfil"
          left={(props) => <List.Icon {...props} icon="account-edit" />}
          right={(props) => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => push("/profile")}
        />

        <List.Item
          title="Sair"
          left={(props) => <List.Icon {...props} icon="logout" />}
          right={(props) =>
            signOutMutation.isPending ? (
              <ActivityIndicator size="small" />
            ) : (
              <List.Icon {...props} icon="chevron-right" />
            )
          }
          onPress={() => signOutMutation.mutate()}
          disabled={signOutMutation.isPending}
        />
      </List.Section>
    </ThemedView>
  )
}
