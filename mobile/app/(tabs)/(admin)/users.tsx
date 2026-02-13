import { Dialog, ThemedView } from "@/components/ui"
import { UserForm, UsersList } from "@/components/users"
import { useDebounce, useModal, useTheme } from "@/hooks"
import { getProfiles } from "@/services/profile-service"
import { PageParams } from "@/types/app"
import { Profile } from "@/types/profiles"
import { rolesOptions, RoleType } from "@/types/roles"
import { FIVE_HUNDRED_MS } from "@/utils/times"
import { useInfiniteQuery } from "@tanstack/react-query"
import { useCallback, useMemo, useState } from "react"
import { FlatList, View } from "react-native"
import { Searchbar, Text, TouchableRipple } from "react-native-paper"

const PROFILES_PER_PAGE = 20

export default function UsersScreen() {
  const { theme } = useTheme()

  const [roles, setRoles] = useState<RoleType[]>([])
  const [searchQuery, setSearchQuery] = useState("")

  const modal = useModal<Profile>()
  const searchDebounced = useDebounce({ value: searchQuery, delay: FIVE_HUNDRED_MS })

  const {
    data: profilesData,
    isLoading: loadingProfiles,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["users", searchDebounced, roles],
    initialPageParam: null,
    queryFn: ({ pageParam }: PageParams) =>
      getProfiles({
        search: searchDebounced,
        limit: PROFILES_PER_PAGE,
        nextCursor: pageParam,
        roles,
      }),
    getNextPageParam: (lastPage) => lastPage.nextCursor || null,
  })

  const profiles = useMemo(() => profilesData?.pages.flatMap((page) => page.data) || [], [profilesData])

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  const onToggleRole = useCallback((role: RoleType) => {
    setRoles((prevRoles) => (prevRoles.includes(role) ? prevRoles.filter((r) => r !== role) : [...prevRoles, role]))
  }, [])

  return (
    <ThemedView style={{ paddingVertical: 20, paddingHorizontal: 10 }}>
      <Searchbar
        placeholder="Pesquisar usuários"
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={{ marginBottom: 10, borderRadius: 8, marginTop: 0 }}
      />

      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <FlatList
          data={rolesOptions}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(role) => role.value}
          style={{ marginBottom: 10, maxHeight: 40 }}
          ItemSeparatorComponent={() => <View style={{ width: 8 }} />}
          renderItem={({ item: role }) => {
            const isSelected = roles.includes(role.value as RoleType)

            return (
              <TouchableRipple
                onPress={() => onToggleRole(role.value as RoleType)}
                borderless
                style={{
                  backgroundColor: isSelected ? theme.colors.primary : theme.colors.elevation.level2,
                  borderRadius: 10,
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderWidth: isSelected ? 1 : 0,
                  borderColor: theme.colors.primary,
                }}
              >
                <Text
                  style={{
                    color: isSelected ? theme.colors.onPrimary : theme.colors.onSurface,
                    fontWeight: isSelected ? "600" : "400",
                    fontSize: 13,
                  }}
                >
                  {role.label}
                </Text>
              </TouchableRipple>
            )
          }}
        />
      </View>

      <UsersList
        profiles={profiles}
        onEndReached={onEndReached}
        isFetchingNextPage={isFetchingNextPage}
        loadingProfiles={loadingProfiles}
        onEditProfile={modal.openModal}
      />

      <Dialog
        visible={modal.isModalOpen}
        onDismiss={modal.closeModal}
        title="Editar Usuário"
        content={<UserForm profile={modal.data ?? null} onCloseForm={modal.closeModal} />}
      />
    </ThemedView>
  )
}
