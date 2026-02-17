import { Ionicons } from "@expo/vector-icons"
import { FlatList, StyleSheet, View } from "react-native"
import { ActivityIndicator, IconButton, MD2Colors, Modal, Portal, Text } from "react-native-paper"

import { useAuth } from "@/auth/use-auth"
import { useTheme } from "@/hooks"
import { saveBookmark } from "@/services/bookmark-service"
import { getBusesByStopId } from "@/services/stop-service"
import { Nullable } from "@/types/app"
import { BookmarkTargets } from "@/types/bookmark"
import { NearbyStop } from "@/types/nearby"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback } from "react"
import Toast from "react-native-toast-message"
import { Loading } from "../ui"
import { BusCard } from "./bus-card"

type Props = {
  open: boolean
  stop: Nullable<NearbyStop>
  onDismiss: VoidFunction
}

export function StopInfo({ open, stop, onDismiss }: Props) {
  const { theme } = useTheme()
  const { user, bookmarks } = useAuth()

  const queryClient = useQueryClient()

  const { data: busesData, isLoading: loadingBuses } = useQuery({
    queryKey: ["stop-buses", stop?.id],
    queryFn: () => getBusesByStopId(String(stop?.id)),
    enabled: !!stop?.id,
  })

  const bookmarkMutation = useMutation({
    mutationFn: saveBookmark,
    onSuccess: () => {
      Toast.show({ type: "success", text1: "Favoritos atualizados!", position: "top" })

      queryClient.setQueryData<BookmarkTargets>(["bookmarks", user?.id], (old) => {
        if (!old || !stop?.id) return old

        const newStopIds = new Set(old.stopIds)

        if (newStopIds.has(stop.id)) {
          newStopIds.delete(stop.id)
          return { ...old, stopIds: newStopIds }
        }

        newStopIds.add(stop.id)

        return { ...old, stopIds: newStopIds }
      })

      queryClient.invalidateQueries({ queryKey: ["stops-bookmarks", user?.id] })
    },
    onError: () => {
      Toast.show({ type: "error", text1: "Erro ao atualizar favoritos!", position: "top" })
    },
  })

  const toggleBookmark = useCallback(() => {
    if (!stop?.id || !user?.id) return

    bookmarkMutation.mutate({
      stop_id: stop.id,
      user_id: user.id,
    })
  }, [stop?.id, user?.id, bookmarkMutation])

  if (loadingBuses) {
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
              <Ionicons name="location-sharp" size={24} color="#000000" />

              <Text variant="titleMedium">{stop?.name || "N/A"}</Text>
            </View>

            <View style={styles.activityIndicatorContainer}>
              {bookmarkMutation.isPending ? (
                <ActivityIndicator animating={true} color={MD2Colors.red800} />
              ) : (
                <IconButton
                  iconColor={bookmarks.stopIds.has(String(stop?.id)) ? "red" : "#000000"}
                  icon={bookmarks.stopIds.has(String(stop?.id)) ? "heart" : "heart-outline"}
                  onPress={toggleBookmark}
                />
              )}
            </View>
          </View>

          <FlatList
            data={busesData || []}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <BusCard bus={item} />}
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            ListEmptyComponent={
              <View style={{ marginTop: 20, alignItems: "center" }}>
                <Text variant="bodyMedium">Nenhum ônibus previsto para este ponto de parada.</Text>
              </View>
            }
          />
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
})
