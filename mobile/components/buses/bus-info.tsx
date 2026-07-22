import { useAuth } from "@/auth/use-auth"
import { useElapsedSeconds, useTheme } from "@/hooks"
import { saveBookmark } from "@/services/bookmark-service"
import { getStopsByBusId } from "@/services/bus-service"
import { Nullable } from "@/types/app"
import { BookmarkTargets } from "@/types/bookmark"
import { NearbyBus } from "@/types/nearby"
import { formatSeconds } from "@/utils/format-time"
import { Ionicons } from "@expo/vector-icons"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback, useMemo } from "react"
import { StyleSheet, View } from "react-native"
import { FlatList } from "react-native-gesture-handler"
import { ActivityIndicator, IconButton, MD2Colors, Modal, Portal, Text } from "react-native-paper"
import Toast from "react-native-toast-message"
import { Loading } from "../ui"
import { RatingBus } from "./rating-bus"
import { StopCard } from "./stop-card"

type Props = {
  open: boolean
  bus: Nullable<NearbyBus>
  onDismiss: VoidFunction
}

export function BusInfo({ open, bus, onDismiss }: Props) {
  const { theme } = useTheme()
  const { user, bookmarks } = useAuth()

  const queryClient = useQueryClient()

  const elapsedSeconds = useElapsedSeconds(bus?.on_route ? bus.updated_at : null)

  const { data: stopsData, isLoading: loadingStops } = useQuery({
    queryKey: ["bus-stops", bus?.id],
    queryFn: () => getStopsByBusId(String(bus?.id)),
    enabled: !!bus?.id,
  })

  const bookmarkMutation = useMutation({
    mutationFn: saveBookmark,
    onSuccess: () => {
      Toast.show({ type: "success", text1: "Favoritos atualizados!", position: "top" })

      queryClient.setQueryData<BookmarkTargets>(["bookmarks", user?.id], (old) => {
        if (!old || !bus?.id) return old

        const newBusIds = new Set(old.busIds)

        if (newBusIds.has(bus.id)) {
          newBusIds.delete(bus.id)
          return { ...old, busIds: newBusIds }
        }

        newBusIds.add(bus.id)

        return { ...old, busIds: newBusIds }
      })

      queryClient.invalidateQueries({ queryKey: ["buses-bookmarks", user?.id] })
    },
    onError: () => {
      Toast.show({ type: "error", text1: "Erro ao atualizar favoritos!", position: "top" })
    },
  })

  const toggleBookmark = useCallback(() => {
    if (!bus?.id || !user?.id) return

    bookmarkMutation.mutate({
      bus_id: bus.id,
      user_id: user.id,
    })
  }, [bus?.id, user?.id, bookmarkMutation])

  const stops = useMemo(() => {
    if (!stopsData?.length) return []

    return stopsData
  }, [stopsData])

  if (loadingStops) {
    return (
      <Portal>
        <Modal visible={open} contentContainerStyle={styles.modalContainer} onDismiss={onDismiss}>
          <View style={{ ...styles.container, backgroundColor: theme.colors.surface }}>
            <Loading />
          </View>
        </Modal>
      </Portal>
    )
  }

  return (
    <Portal>
      <Modal visible={open} contentContainerStyle={styles.modalContainer} onDismiss={onDismiss}>
        <View style={{ ...styles.container, backgroundColor: theme.colors.surface }}>
          <View style={styles.header}>
            <View style={styles.headerTitle}>
              <Ionicons name="bus" size={24} color="#000000" />

              <Text variant="titleMedium">{bus?.name || "N/A"}</Text>
            </View>

            <View style={styles.activityIndicatorContainer}>
              {bookmarkMutation.isPending ? (
                <ActivityIndicator animating={true} color={MD2Colors.red800} />
              ) : (
                <IconButton
                  iconColor={bookmarks.busIds.has(String(bus?.id)) ? "red" : "#000000"}
                  icon={bookmarks.busIds.has(String(bus?.id)) ? "heart" : "heart-outline"}
                  onPress={toggleBookmark}
                />
              )}
            </View>
          </View>

          {elapsedSeconds !== null && (
            <View style={styles.locationStatus}>
              <Ionicons name="radio-outline" size={14} color="#2ecc71" />
              <Text variant="bodySmall" style={{ color: "#666" }}>
                Localização enviada há {formatSeconds(elapsedSeconds)}
              </Text>
            </View>
          )}

          <FlatList
            data={stops}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <StopCard
                stop={item}
                isNextStop={item.id === bus?.next_stop_id}
                etaToNextStopInSeconds={bus?.eta_to_next_stop_in_seconds}
                isLastStop={index === stops.length - 1}
              />
            )}
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            ListEmptyComponent={
              <View style={{ marginTop: 20, alignItems: "center" }}>
                <Text variant="bodyMedium">Nenhuma parada encontrada para este ônibus.</Text>
              </View>
            }
          />

          <RatingBus busId={bus?.id} userId={user?.id} />
        </View>
      </Modal>
    </Portal>
  )
}

const styles = StyleSheet.create({
  modalContainer: {
    position: "absolute",
    bottom: 0,
    margin: 0,
    width: "100%",
  },
  container: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    elevation: 4,
    height: 340,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    flexDirection: "row",
    gap: 5,
  },
  activityIndicatorContainer: {
    width: 48,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
  },
  locationStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
})
