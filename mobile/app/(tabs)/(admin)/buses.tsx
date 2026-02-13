import { BusesList, BusForm } from "@/components/buses"
import { Dialog, ThemedView } from "@/components/ui"
import { useDebounce, useModal } from "@/hooks"
import { getBuses } from "@/services/bus-service"
import { PageParams } from "@/types/app"
import { Bus } from "@/types/buses"
import { FIVE_HUNDRED_MS } from "@/utils/times"
import { useInfiniteQuery } from "@tanstack/react-query"
import { useCallback, useMemo, useState } from "react"
import { StyleSheet } from "react-native"
import { FAB, Searchbar } from "react-native-paper"

const BUSES_PER_PAGE = 20

export default function BusScreen() {
  const [searchQuery, setSearchQuery] = useState("")

  const modal = useModal<Bus>()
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
        limit: BUSES_PER_PAGE,
        nextCursor: pageParam,
      }),
    getNextPageParam: (lastPage) => lastPage.nextCursor || null,
  })

  const buses = useMemo(() => busesData?.pages.flatMap((page) => page.data) || [], [busesData])

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  return (
    <ThemedView style={{ paddingVertical: 20, paddingHorizontal: 10 }}>
      <Searchbar
        placeholder="Pesquisar ônibus"
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={{ marginBottom: 10, borderRadius: 8 }}
      />

      <BusesList
        buses={buses}
        loadingBuses={loadingBuses}
        isFetchingNextPage={isFetchingNextPage}
        onEndReached={onEndReached}
        onEditBus={modal.openModal}
      />

      <Dialog
        visible={modal.isModalOpen}
        onDismiss={modal.closeModal}
        title={modal.data ? "Editar Ônibus" : "Novo Ônibus"}
        content={<BusForm bus={modal.data} onCloseForm={modal.closeModal} />}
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
