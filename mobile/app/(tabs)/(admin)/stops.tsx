import { StopForm, StopsList } from "@/components/stops"
import { Dialog, ThemedView } from "@/components/ui"
import { useDebounce, useModal } from "@/hooks"
import { getStops } from "@/services/stop-service"
import { PageParams } from "@/types/app"
import { Stop } from "@/types/stops"
import { FIVE_HUNDRED_MS } from "@/utils/times"
import { useInfiniteQuery } from "@tanstack/react-query"
import { useCallback, useMemo, useState } from "react"
import { StyleSheet } from "react-native"
import { FAB, Searchbar } from "react-native-paper"

const STOPS_PER_PAGE = 20

export default function StopsScreen() {
  const modal = useModal<Stop>()

  const [searchQuery, setSearchQuery] = useState("")

  const searchDebounced = useDebounce({ value: searchQuery, delay: FIVE_HUNDRED_MS })

  const {
    data: stopsData,
    isLoading: loadingStops,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["stops", searchDebounced],
    initialPageParam: null,
    queryFn: ({ pageParam }: PageParams) =>
      getStops({
        search: searchDebounced,
        limit: STOPS_PER_PAGE,
        nextCursor: pageParam,
      }),
    getNextPageParam: (lastPage) => lastPage.nextCursor || null,
  })

  const stops = useMemo(() => stopsData?.pages.flatMap((page) => page.data) || [], [stopsData])

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  return (
    <ThemedView style={{ paddingVertical: 20, paddingHorizontal: 10 }}>
      <Searchbar
        placeholder="Pesquisar paradas"
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={{ marginBottom: 10, borderRadius: 8 }}
      />

      <StopsList
        stops={stops}
        loadingStops={loadingStops}
        isFetchingNextPage={isFetchingNextPage}
        onEndReached={onEndReached}
        onEditStop={modal.openModal}
      />

      <Dialog
        visible={modal.isModalOpen}
        onDismiss={modal.closeModal}
        title={modal.data?.id ? "Editar Parada" : "Nova Parada"}
        content={<StopForm stop={modal.data} onCloseForm={modal.closeModal} />}
      />

      <FAB icon="plus" style={styles.fab} onPress={() => modal.openModal()} />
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
