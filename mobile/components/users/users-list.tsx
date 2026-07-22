import { useTheme } from "@/hooks"
import { Profile } from "@/types/profiles"
import { rolesLabels } from "@/types/roles"
import { FontAwesome5, Ionicons } from "@expo/vector-icons"
import { FlatList, View } from "react-native"
import { ActivityIndicator, IconButton, List, Text } from "react-native-paper"
import { Loading } from "../ui"

type Props = {
  profiles: Profile[]
  loadingProfiles: boolean
  isFetchingNextPage: boolean
  onEndReached: VoidFunction
  onEditProfile: (profile: Profile) => void
}

export function UsersList({ profiles, loadingProfiles, isFetchingNextPage, onEndReached, onEditProfile }: Props) {
  if (loadingProfiles) return <Loading />

  return (
    <FlatList
      data={profiles}
      renderItem={({ item }) => <ProfileItem profile={item} onEditProfile={() => onEditProfile(item)} />}
      keyExtractor={(item) => item.id}
      onEndReached={onEndReached}
      ListFooterComponent={isFetchingNextPage ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null}
      onEndReachedThreshold={0.1}
      contentContainerStyle={{ flexGrow: 1 }}
      ListEmptyComponent={
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Ionicons name="people-outline" size={64} color="#999" />

          <Text variant="bodyMedium" style={{ marginTop: 16, color: "#999" }}>
            Nenhum usuário encontrado.
          </Text>
        </View>
      }
    />
  )
}

type ItemProps = {
  profile: Profile
  onEditProfile: VoidFunction
}

const ProfileItem = ({ profile, onEditProfile }: ItemProps) => {
  const { theme } = useTheme()

  const isBlocked = profile.blocked

  return (
    <List.Item
      style={{
        borderWidth: 1,
        borderColor: theme.colors.elevation.level4,
        borderRadius: 12,
        marginBottom: 8,
        backgroundColor: theme.colors.surface,
        paddingLeft: 12,
      }}
      contentStyle={{ minWidth: 0 }}
      title={() => (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, minWidth: 0 }}>
          <Text variant="titleMedium" numberOfLines={1} style={{ fontWeight: "600", flexShrink: 1 }}>
            {profile.name || "N/A"}
          </Text>

          <View
            style={{
              backgroundColor: isBlocked ? theme.colors.errorContainer : theme.colors.primaryContainer,
              paddingHorizontal: 8,
              paddingVertical: 2,
              borderRadius: 6,
              flexShrink: 0,
            }}
          >
            <Text
              variant="labelSmall"
              style={{
                color: isBlocked ? theme.colors.onErrorContainer : theme.colors.onPrimaryContainer,
                fontWeight: "500",
              }}
            >
              {isBlocked ? "Bloqueado" : "Ativo"}
            </Text>
          </View>
        </View>
      )}
      description={() => (
        <View style={{ gap: 6, marginTop: 6 }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {profile.roles.map((role) => (
              <View
                key={role}
                style={{
                  backgroundColor: theme.colors.elevation.level2,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 6,
                }}
              >
                <Text variant="labelSmall">{rolesLabels[role]}</Text>
              </View>
            ))}
          </View>

          {profile.driver_license && (
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              CNH: {profile.driver_license}
            </Text>
          )}
        </View>
      )}
      left={() => (
        <List.Icon
          icon={isBlocked ? "account-lock" : "account"}
          color={isBlocked ? theme.colors.error : theme.colors.primary}
        />
      )}
      right={() => (
        <IconButton
          icon={({ size, color }) => <FontAwesome5 name="edit" size={size} color={color} />}
          size={20}
          containerColor="#BBDEFB"
          style={{ marginTop: 0, borderRadius: 4 }}
          onPress={onEditProfile}
        />
      )}
    />
  )
}
