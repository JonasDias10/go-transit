import { useAuth } from "@/auth/use-auth"
import { saveBookmark } from "@/services/bookmark-service"
import { getBusesByStopId } from "@/services/stop-service"
import { BookmarkTargets } from "@/types/bookmark"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback, useMemo } from "react"
import { View } from "react-native"
import { ActivityIndicator, Card, IconButton, Text } from "react-native-paper"
import Toast from "react-native-toast-message"
import { BusCard } from "../stops/bus-card"

type Props = {
  stopId: string
  open: boolean
}

export function StopDetails({ stopId, open }: Props) {
  const { user } = useAuth()

  const queryClient = useQueryClient()

  const toggleBookmark = useMutation({
    mutationFn: saveBookmark,
    onSuccess: () => {
      Toast.show({ type: "success", text1: "Parada removida dos favoritos." })
    },
    onSettled: (_, __, vars) => {
      queryClient.setQueryData<BookmarkTargets>(["bookmarks", user?.id], (old) => {
        if (!old || !vars.stop_id) return old

        const next = new Set(old.stopIds)

        if (next.has(vars.stop_id)) {
          next.delete(vars.stop_id)
          return { ...old, stopIds: next }
        }

        return old
      })

      queryClient.invalidateQueries({ queryKey: ["stops-bookmarks", user?.id] })
    },
    onError: () => {
      Toast.show({ type: "error", text1: "Erro ao remover favorito." })
    },
  })

  const toggleStopBookmark = useCallback(() => {
    if (!user?.id) return
    toggleBookmark.mutate({ user_id: user.id, stop_id: stopId })
  }, [user?.id, toggleBookmark, stopId])

  const { data: busesData, isLoading: loadingBuses } = useQuery({
    queryKey: ["stop-buses", stopId],
    queryFn: () => getBusesByStopId(stopId),
    enabled: open,
  })

  const buses = useMemo(() => {
    if (!busesData?.length) return []

    return busesData || []
  }, [busesData])

  if (loadingBuses) {
    return (
      <Card style={{ margin: 16, padding: 16, backgroundColor: "#FFFFFF" }} elevation={2}>
        <View style={{ minHeight: 50, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator />
        </View>
      </Card>
    )
  }

  if (!buses.length) {
    return (
      <Card style={{ margin: 16, padding: 16, backgroundColor: "#FFFFFF" }} elevation={2}>
        <View style={{ alignItems: "flex-end", paddingHorizontal: 8 }}>
          {toggleBookmark.isPending ? (
            <ActivityIndicator size="small" style={{ padding: 10 }} />
          ) : (
            <IconButton icon="delete-outline" onPress={toggleStopBookmark} />
          )}
        </View>

        <View style={{ minHeight: 50, justifyContent: "center", alignItems: "center" }}>
          <Text>Nenhum detalhe disponível para esta parada.</Text>
        </View>
      </Card>
    )
  }

  return (
    <View style={{ padding: 16 }}>
      <View style={{ alignItems: "flex-end" }}>
        {toggleBookmark.isPending ? (
          <ActivityIndicator size="small" style={{ padding: 10 }} />
        ) : (
          <IconButton icon="delete-outline" onPress={toggleStopBookmark} />
        )}
      </View>

      {buses.map((bus) => (
        <BusCard key={bus.id} bus={bus} />
      ))}
    </View>
  )
}
