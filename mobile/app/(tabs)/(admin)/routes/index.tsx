import { RoutesList } from "@/components/routes"
import { ThemedView } from "@/components/ui"
import { useDebounce } from "@/hooks"
import { getRoutesWithStartAndEnd } from "@/services/route-service"
import { PageParams } from "@/types/app"
import { FIVE_HUNDRED_MS } from "@/utils/times"
import { useInfiniteQuery } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { useCallback, useMemo, useState } from "react"
import { StyleSheet } from "react-native"
import { FAB, Searchbar } from "react-native-paper"

const ROUTES_PER_PAGE = 20

export default function RoutesScreen() {
  const { push } = useRouter()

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

  const routes = useMemo(() => routesData?.pages.flatMap((page) => page.data) || [], [routesData])

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  const handleEditRoute = useCallback(
    (routeId: string) => {
      push({ pathname: "/(tabs)/(admin)/routes/[id]", params: { id: routeId } })
    },
    [push],
  )

  const handleAddRoute = useCallback(() => {
    push("/(tabs)/(admin)/routes/new")
  }, [push])

  return (
    <ThemedView style={{ paddingVertical: 20, paddingHorizontal: 10 }}>
      <Searchbar
        placeholder="Pesquisar rotas"
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={{ marginBottom: 10, borderRadius: 8 }}
      />

      <RoutesList
        routes={routes}
        loadingRoutes={loadingRoutes}
        isFetchingNextPage={isFetchingNextPage}
        onEndReached={onEndReached}
        onEditRoute={(route) => handleEditRoute(route.id)}
      />

      <FAB icon="plus" style={styles.fab} onPress={handleAddRoute} />
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 0,
  },
})
