import { useDebounce } from "@/hooks"
import { getBuses } from "@/services/bus-service"
import { Nullable, PageParams } from "@/types/app"
import { Bus } from "@/types/buses"
import { FIVE_HUNDRED_MS } from "@/utils/times"
import { useInfiniteQuery } from "@tanstack/react-query"
import { useCallback, useMemo, useState } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { FlatList, View } from "react-native"
import { ActivityIndicator, Checkbox, ProgressBar, Text, TextInput } from "react-native-paper"

const BUSES_PER_PAGE = 10

export function TwoStep() {
  const {
    getValues,
    setValue,
    formState: { errors },
  } = useFormContext()

  const selectedBuses: Bus[] = useWatch({
    name: "buses",
    control: undefined,
    defaultValue: [],
  })

  const [search, setSearch] = useState("")

  const debouncedSearch = useDebounce({
    value: search,
    delay: FIVE_HUNDRED_MS,
  })

  const {
    data: busesData,
    isLoading: loadingBuses,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["buses", debouncedSearch],
    initialPageParam: null,
    queryFn: async ({ pageParam }: PageParams) =>
      getBuses({
        limit: BUSES_PER_PAGE,
        nextCursor: pageParam,
        search: debouncedSearch,
      }),
    getNextPageParam: (lastPage) => lastPage.nextCursor || null,
  })

  const buses = useMemo(() => busesData?.pages.flatMap((page) => page.data) || [], [busesData])

  const onCheckboxBusesChange = useCallback(
    (bus: Bus) => {
      const current: Bus[] = getValues("buses") || []

      const updated = current.some((b) => b.id === bus.id) ? current.filter((b) => b.id !== bus.id) : [...current, bus]

      setValue("buses", updated, { shouldValidate: true })
    },
    [getValues, setValue],
  )

  const errorMessage = errors.buses?.message as Nullable<string>

  const handleFetchNextPage = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  if (loadingBuses && buses.length === 0) {
    return (
      <View style={{ marginBottom: 20 }}>
        <TextInput
          mode="outlined"
          label="Buscar ônibus"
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
        label="Buscar ônibus"
        value={search}
        onChangeText={setSearch}
        style={{ marginBottom: 15 }}
      />

      <FlatList
        style={{ marginTop: 5, maxHeight: 220 }}
        data={buses}
        keyExtractor={(item) => item.id}
        onEndReached={handleFetchNextPage}
        onEndReachedThreshold={0.4}
        renderItem={({ item }) => (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 10,
            }}
          >
            <Text style={{ flex: 1 }}>{item.name}</Text>

            <Checkbox
              status={selectedBuses.some((b) => b.id === item.id) ? "checked" : "unchecked"}
              onPress={() => onCheckboxBusesChange(item)}
            />
          </View>
        )}
        ListFooterComponent={isFetchingNextPage ? <ActivityIndicator animating={true} /> : null}
        ListEmptyComponent={
          <Text variant="bodyMedium" style={{ marginTop: 10, color: "#999" }}>
            Nenhum ônibus encontrado.
          </Text>
        }
      />

      {!!errorMessage && (
        <Text variant="bodyMedium" style={{ marginTop: 10, color: "red" }}>
          {errorMessage}
        </Text>
      )}
    </View>
  )
}
