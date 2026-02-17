import { useDebounce, useTheme } from "@/hooks"
import { getStops } from "@/services/stop-service"
import { Nullable, PageParams } from "@/types/app"
import { Stop } from "@/types/stops"
import { FIVE_HUNDRED_MS } from "@/utils/times"
import { useInfiniteQuery } from "@tanstack/react-query"
import { useCallback, useMemo, useState } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { Dimensions, FlatList, Pressable, View } from "react-native"
import DraggableFlatList, { ScaleDecorator } from "react-native-draggable-flatlist"
import { ActivityIndicator, Checkbox, IconButton, ProgressBar, Text, TextInput } from "react-native-paper"

const { height } = Dimensions.get("window")

const STOPS_PER_PAGE = 10

export function ThreeStep() {
  const { theme } = useTheme()

  const {
    getValues,
    setValue,
    formState: { errors },
  } = useFormContext()

  const orderedStops: Stop[] = useWatch({
    name: "stops",
    defaultValue: [],
  })

  const [search, setSearch] = useState("")

  const debouncedSearch = useDebounce({
    value: search,
    delay: FIVE_HUNDRED_MS,
  })

  const {
    data: stopsData,
    isLoading: loadingStops,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["stops", debouncedSearch],
    initialPageParam: null,
    queryFn: async ({ pageParam }: PageParams) =>
      getStops({
        limit: STOPS_PER_PAGE,
        nextCursor: pageParam,
        search: debouncedSearch,
      }),
    getNextPageParam: (lastPage) => lastPage.nextCursor || null,
  })

  const stops = useMemo(() => stopsData?.pages.flatMap((page) => page.data) || [], [stopsData])

  const toggleStop = useCallback(
    (stop: Stop) => {
      const current: Stop[] = getValues("stops") || []
      const exists = current.some((s) => s.id === stop.id)

      const updated = exists
        ? current.filter((s) => s.id !== stop.id)
        : [
            ...current,
            {
              id: stop.id,
              name: stop.name,
              orderInRoute: current.length,
            },
          ]

      setValue("stops", updated, { shouldValidate: true })
    },
    [getValues, setValue],
  )

  const handleDragEnd = useCallback(
    ({ data }: { data: Stop[] }) => {
      const reordered = data.map((stop, index) => ({
        ...stop,
        orderInRoute: index,
      }))

      setValue("stops", reordered, { shouldValidate: true })
    },
    [setValue],
  )

  const handleFetchNextPage = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  const errorMessage = errors.stops?.message as Nullable<string>

  const { maxOrdersHeight, maxStopsHeight } = useMemo(() => {
    const baseHeight = height - 400

    return {
      maxOrdersHeight: baseHeight * 0.42,
      maxStopsHeight: baseHeight * 0.42,
    }
  }, [])

  const draggableData = useMemo<Stop[]>(() => orderedStops.map((stop) => ({ ...stop })), [orderedStops])

  if (loadingStops && stops.length === 0) {
    return (
      <View style={{ marginBottom: 20 }}>
        <TextInput
          mode="outlined"
          label="Buscar paradas"
          value={search}
          onChangeText={setSearch}
          style={{ marginBottom: 30 }}
        />

        <ProgressBar indeterminate />
      </View>
    )
  }

  return (
    <View>
      <TextInput
        mode="outlined"
        label="Buscar paradas"
        value={search}
        onChangeText={setSearch}
        style={{ marginBottom: 15 }}
      />

      {orderedStops.length > 0 && (
        <>
          <Text variant="titleMedium" style={{ marginBottom: 6 }}>
            Ordem das Paradas ({orderedStops.length})
          </Text>

          <DraggableFlatList
            style={{ maxHeight: maxOrdersHeight, marginBottom: 10 }}
            data={draggableData}
            keyExtractor={(item) => item.id}
            onDragEnd={handleDragEnd}
            renderItem={({ item, drag }) => (
              <ScaleDecorator>
                <Pressable onLongPress={drag}>
                  <View
                    style={{
                      borderColor: "#E0E0E0",
                      backgroundColor: theme.colors.background,
                      borderWidth: 1,
                      borderRadius: 8,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 6,
                      padding: 8,
                    }}
                  >
                    <Text style={{ flex: 1 }}>{item.name}</Text>
                    <IconButton icon="drag" size={18} />
                  </View>
                </Pressable>
              </ScaleDecorator>
            )}
          />
        </>
      )}

      <Text variant="titleMedium" style={{ marginBottom: 6 }}>
        Todas as Paradas
      </Text>

      <FlatList
        style={{ maxHeight: maxStopsHeight }}
        data={stops}
        keyExtractor={(item) => item.id}
        renderItem={({ item: stop }) => (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <Text style={{ flex: 1 }}>{stop.name}</Text>

            <Checkbox
              status={orderedStops.some((s) => s.id === stop.id) ? "checked" : "unchecked"}
              onPress={() => toggleStop(stop)}
            />
          </View>
        )}
        onEndReached={handleFetchNextPage}
        ListFooterComponent={isFetchingNextPage ? <ActivityIndicator animating={true} /> : null}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={
          <Text variant="bodyMedium" style={{ marginTop: 10, color: "#999" }}>
            Nenhuma parada encontrada.
          </Text>
        }
      />

      {!!errorMessage && <Text style={{ color: "red", marginTop: 10 }}>{errorMessage}</Text>}
    </View>
  )
}
