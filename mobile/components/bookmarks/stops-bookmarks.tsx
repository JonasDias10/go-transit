import { useAuth } from "@/auth/use-auth"
import { myStopsBookmarks } from "@/services/bookmark-service"
import { Nullable } from "@/types/app"
import { Stop } from "@/types/stops"
import { useQuery } from "@tanstack/react-query"
import { useMemo, useState } from "react"
import { StyleSheet, View } from "react-native"
import { List, ProgressBar } from "react-native-paper"
import { StopDetails } from "./stop-details"

export function StopsBookmarks() {
  const { user } = useAuth()

  const [expandedStop, setExpandedStop] = useState<Nullable<string>>(null)

  const { data: bookmarks, isLoading } = useQuery({
    queryKey: ["stops-bookmarks", user?.id],
    queryFn: () => myStopsBookmarks(String(user?.id)),
    enabled: !!user?.id,
  })

  const stops: Stop[] = useMemo(() => {
    if (!bookmarks?.length) return []

    return bookmarks.map((bookmark) => bookmark.stop).filter((stopItem): stopItem is Stop => stopItem !== null)
  }, [bookmarks])

  if (isLoading) {
    return (
      <View style={{ minHeight: "50%", justifyContent: "center", alignItems: "center" }}>
        <ProgressBar indeterminate style={{ width: 200 }} />
      </View>
    )
  }

  return (
    <List.Accordion title={`Paradas (${stops.length})`} left={(p) => <List.Icon {...p} icon="directions" />}>
      {stops.length === 0 && <List.Item title="Nenhuma parada favoritada." />}

      {stops.map((stop) => {
        const expanded = expandedStop === stop.id

        return (
          <List.Accordion
            key={stop.id}
            title={stop.name}
            description={expanded ? "Ocultar Detalhes" : "Ver Detalhes"}
            expanded={expanded}
            onPress={() => setExpandedStop(expanded ? null : stop.id)}
            left={(props) => <List.Icon {...props} icon="map-marker" />}
            style={styles.card}
          >
            <StopDetails stopId={stop.id} open={expanded} />
          </List.Accordion>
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
    borderLeftColor: "#CCC",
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
})
