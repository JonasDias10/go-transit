import { useDebounce, useTheme } from "@/hooks"
import { getRoutesWithStartAndEnd } from "@/services/route-service"
import { PageParams } from "@/types/app"
import { RouteWithStartEnd } from "@/types/routes"
import { FIVE_HUNDRED_MS } from "@/utils/times"
import { Ionicons, MaterialIcons } from "@expo/vector-icons"
import { useInfiniteQuery } from "@tanstack/react-query"
import { useCallback, useMemo, useState } from "react"
import { FlatList, View } from "react-native"
import { ActivityIndicator, List, Text, TextInput } from "react-native-paper"

const ROUTES_PER_PAGE = 20

type Props = {
  onSelectRoute: (route: RouteWithStartEnd) => void
}

export function SelectRoute({ onSelectRoute }: Props) {
  const { theme } = useTheme()

  const [searchQuery, setSearchQuery] = useState("")

  const searchDebounced = useDebounce({ value: searchQuery, delay: FIVE_HUNDRED_MS })

  const {
    data: routesData,
    isLoading: loadingRoutes,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["routes", searchDebounced],
    initialPageParam: null,
    queryFn: ({ pageParam }: PageParams) =>
      getRoutesWithStartAndEnd({
        search: searchDebounced,
        limit: ROUTES_PER_PAGE,
        nextCursor: pageParam,
      }),
    getNextPageParam: (lastPage) => lastPage.nextCursor || null,
  })

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  const routes = useMemo(() => routesData?.pages.flatMap((page) => page.data) || [], [routesData])

  return (
    <>
      <Text variant="titleLarge">Escolha a Rota</Text>

      <TextInput
        mode="outlined"
        label="Buscar rota"
        value={searchQuery}
        onChangeText={setSearchQuery}
        style={{ marginBottom: 15 }}
      />

      {loadingRoutes && <ActivityIndicator style={{ marginVertical: 16 }} />}

      <FlatList
        style={{ marginTop: 5, maxHeight: 200 }}
        data={routes}
        renderItem={({ item }) => (
          <List.Item
            title={item.name}
            description={() => <RouteDescription {...item} />}
            onPress={() => onSelectRoute(item)}
            style={{ marginBottom: 5, borderRadius: 4, backgroundColor: theme.colors.background, padding: 4 }}
            right={() => <MaterialIcons name="keyboard-arrow-right" size={24} color={theme.colors.primary} />}
          />
        )}
        keyExtractor={(item) => item.id}
        ListFooterComponent={isFetchingNextPage ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null}
        onEndReachedThreshold={0.1}
        onEndReached={onEndReached}
        ListEmptyComponent={
          <Text variant="bodyMedium" style={{ marginTop: 10, color: "#999" }}>
            Nenhuma rota encontrada.
          </Text>
        }
      />
    </>
  )
}

const RouteDescription = (route: RouteWithStartEnd) => {
  const begin = route.start_stop?.name || "Desconhecido"
  const end = route.end_stop?.name || "Desconhecido"

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 2,
      }}
    >
      <Ionicons name="location-outline" size={14} color="#777" />
      <Text variant="bodySmall" numberOfLines={1}>
        {begin}
      </Text>

      <Ionicons name="arrow-forward-outline" size={14} color="#777" />

      <Ionicons name="flag-outline" size={14} color="#777" />
      <Text variant="bodySmall" numberOfLines={1}>
        {end}
      </Text>
    </View>
  )
}
