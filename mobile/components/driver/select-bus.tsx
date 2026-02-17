import { useDebounce, useTheme } from "@/hooks"
import { getBuses } from "@/services/bus-service"
import { PageParams } from "@/types/app"
import { Bus } from "@/types/buses"
import { FIVE_HUNDRED_MS } from "@/utils/times"
import { MaterialIcons } from "@expo/vector-icons"
import { useInfiniteQuery } from "@tanstack/react-query"
import { useCallback, useMemo, useState } from "react"
import { FlatList } from "react-native"
import { ActivityIndicator, List, Text, TextInput } from "react-native-paper"

const BUS_PER_PAGE = 10

type Props = {
  onSelectBus: (bus: Bus) => void
}

export function SelectBus({ onSelectBus }: Props) {
  const { theme } = useTheme()

  const [searchQuery, setSearchQuery] = useState("")

  const searchDebounced = useDebounce({ value: searchQuery, delay: FIVE_HUNDRED_MS })

  const {
    data: busesData,
    isLoading: loadingBuses,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["buses", searchDebounced],
    initialPageParam: null,
    queryFn: ({ pageParam }: PageParams) =>
      getBuses({
        search: searchDebounced,
        limit: BUS_PER_PAGE,
        nextCursor: pageParam,
        onRoute: false,
      }),
    getNextPageParam: (lastPage) => lastPage.nextCursor || null,
  })

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  const buses = useMemo(() => busesData?.pages.flatMap((page) => page.data) || [], [busesData])

  return (
    <>
      <Text variant="titleLarge">Escolha o ônibus</Text>

      <TextInput
        mode="outlined"
        label="Buscar ônibus"
        value={searchQuery}
        onChangeText={setSearchQuery}
        style={{ marginBottom: 15 }}
      />

      {loadingBuses && <ActivityIndicator style={{ marginVertical: 16 }} />}

      <FlatList
        style={{ marginTop: 5, maxHeight: 200 }}
        data={buses}
        renderItem={({ item }) => (
          <List.Item
            title={item.name}
            description={item.license_plate || "N/A"}
            onPress={() => onSelectBus(item)}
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
            Nenhum ônibus encontrado.
          </Text>
        }
      />
    </>
  )
}
