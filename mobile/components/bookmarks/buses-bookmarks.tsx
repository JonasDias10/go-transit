import { useAuth } from "@/auth/use-auth"
import { myBusesBookmarks, saveBookmark } from "@/services/bookmark-service"
import { BookmarkTargets } from "@/types/bookmark"
import { BusWithSchedules } from "@/types/buses"
import { formatSeconds, fTime } from "@/utils/format-time"
import { Ionicons } from "@expo/vector-icons"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback, useMemo, useState } from "react"
import { StyleSheet, View } from "react-native"
import { ActivityIndicator, IconButton, List, ProgressBar, Text } from "react-native-paper"
import Toast from "react-native-toast-message"

const busKey = (id: string) => `bus:${id}`
const stopKey = (id: string) => `stop:${id}`

export function BusesBookmarks() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const [loadingMap, setLoadingMap] = useState<Map<string, boolean>>(new Map())

  const toggleBookmark = useMutation({
    mutationFn: saveBookmark,
    onSuccess: () => {
      Toast.show({ type: "success", text1: "Favorito removido com sucesso." })
    },
    onMutate: async (vars) => {
      const key = vars.bus_id ? busKey(vars.bus_id) : stopKey(vars.stop_id!)
      setLoadingMap((m) => new Map(m).set(key, true))
    },
    onSettled: (_, __, vars) => {
      const key = vars.bus_id ? busKey(vars.bus_id) : stopKey(vars.stop_id!)
      setLoadingMap((m) => {
        const next = new Map(m)
        next.delete(key)
        return next
      })

      const isStop = Boolean(vars.stop_id)
      const entityId = vars.stop_id || vars.bus_id!

      queryClient.setQueryData<BookmarkTargets>(["bookmarks", user?.id], (old) => {
        if (!old || !entityId) return old

        const targetSet = isStop ? old.stopIds : old.busIds

        const newTargetSet = new Set(targetSet)

        if (newTargetSet.has(entityId)) {
          newTargetSet.delete(entityId)
        } else {
          newTargetSet.add(entityId)
        }

        return isStop ? { ...old, stopIds: newTargetSet } : { ...old, busIds: newTargetSet }
      })

      queryClient.invalidateQueries({ queryKey: ["buses-bookmarks", user?.id] })
    },
    onError: () => {
      Toast.show({ type: "error", text1: "Erro ao remover favorito." })
    },
  })

  const { data: bookmarks, isLoading: loadingBookmarks } = useQuery({
    queryKey: ["buses-bookmarks", user?.id],
    queryFn: () => myBusesBookmarks(String(user?.id)),
    enabled: !!user?.id,
  })

  const toggleBusBookmark = useCallback(
    (busId: string) => {
      if (!user?.id) return

      toggleBookmark.mutate({
        user_id: user.id,
        bus_id: busId,
      })
    },
    [user?.id, toggleBookmark],
  )

  const buses: BusWithSchedules[] = useMemo(() => {
    if (!bookmarks?.length) return []

    return bookmarks.map((bookmark) => bookmark.bus).filter((bus): bus is BusWithSchedules => bus !== null)
  }, [bookmarks])

  if (loadingBookmarks) {
    return (
      <View style={{ minHeight: "50%", justifyContent: "center", alignItems: "center" }}>
        <ProgressBar indeterminate style={{ width: 200 }} />
      </View>
    )
  }

  return (
    <List.Accordion title={`Ônibus (${buses.length})`} left={(p) => <List.Icon {...p} icon="bus" />}>
      {buses.length === 0 && <List.Item title="Nenhum ônibus favoritado." />}

      {buses.map((bus) => {
        if (!bus) return null

        const sortedSchedule = bus.schedules.sort((a, b) => a.localeCompare(b))

        const etaText = bus.on_route
          ? `Em rota • ETA ${formatSeconds(bus.eta_to_next_stop_in_seconds)}`
          : "Fora de rota"

        return (
          <List.Item
            key={bus.id}
            style={[styles.card, { borderLeftColor: bus.on_route ? "#2ecc71" : "#CCC" }]}
            title={() => (
              <View style={styles.header}>
                <Ionicons name="bus" size={18} color={bus.on_route ? "#2ecc71" : "#999"} />
                <Text style={styles.title}>{bus.name}</Text>
              </View>
            )}
            description={() => (
              <View style={styles.content}>
                <Text style={[styles.status, { color: bus.on_route ? "#2ecc71" : "#999" }]}>{etaText}</Text>

                {sortedSchedule.length > 0 && (
                  <View style={styles.scheduleRow}>
                    <Ionicons name="time-outline" size={14} color="#666" />

                    {sortedSchedule.map((time, index) => (
                      <Text key={`${index}-${time}`} style={styles.time}>
                        {fTime(time)}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            )}
            right={() =>
              loadingMap.get(busKey(bus.id)) ? (
                <ActivityIndicator size="small" />
              ) : (
                <IconButton icon="delete-outline" onPress={() => toggleBusBookmark(bus.id)} />
              )
            }
          />
        )
      })}
    </List.Accordion>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginHorizontal: 8,
    marginVertical: 4,
    padding: 6,
    borderLeftWidth: 4,
    elevation: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  content: {
    marginTop: 4,
  },
  status: {
    fontSize: 12,
    marginBottom: 4,
  },
  scheduleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },
  time: {
    fontSize: 12,
    color: "#333",
  },
})
