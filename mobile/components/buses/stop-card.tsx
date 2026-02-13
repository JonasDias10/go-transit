import { Nullable } from "@/types/app"
import { RouteStop } from "@/types/stops"
import { formatSeconds, fTime } from "@/utils/format-time"
import { Ionicons } from "@expo/vector-icons"
import { useMemo } from "react"
import { StyleSheet, View } from "react-native"
import { Text } from "react-native-paper"

type Props = {
  stop: RouteStop
  isNextStop?: boolean
  etaToNextStopInSeconds?: Nullable<number>
  isLastStop?: boolean
}

export function StopCard({ stop, isNextStop = false, etaToNextStopInSeconds = 0, isLastStop = false }: Props) {
  const sortedSchedules = useMemo(() => {
    if (!stop.scheduled_times.length) return []

    return [...stop.scheduled_times].sort((a, b) => a.localeCompare(b))
  }, [stop.scheduled_times])

  return (
    <View style={styles.row}>
      <View style={styles.timeline}>
        <View style={[styles.dot, { backgroundColor: isNextStop ? "#22C55E" : "#000" }]} />
        {!isLastStop && <View style={styles.line} />}
      </View>

      <View style={[styles.card, { borderColor: isNextStop ? "#22C55E" : "#000" }]}>
        <Ionicons name="location-sharp" size={28} color={isNextStop ? "#22C55E" : "#000"} />

        <View style={styles.cardBody}>
          <Text style={styles.cardTitle}>{stop.name || "N/A"}</Text>

          {sortedSchedules.length > 0 && (
            <View style={styles.scheduleRow}>
              <Ionicons name="time-outline" size={14} color="#666" />

              {sortedSchedules.map((time, index) => (
                <Text key={`${index}-${time}`} style={styles.time}>
                  {fTime(time)}
                </Text>
              ))}
            </View>
          )}

          {isNextStop && <Text style={styles.eta}>Chegada: {formatSeconds(etaToNextStopInSeconds ?? 0)}</Text>}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "stretch",
    minHeight: 64,
  },
  timeline: {
    width: 24,
    alignItems: "center",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 14,
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: "#000",
    marginTop: 4,
  },
  card: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
  },
  cardBody: {
    marginLeft: 8,
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "500",
  },
  eta: {
    fontSize: 13,
    opacity: 0.7,
  },
  scheduleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  time: {
    fontSize: 12,
    color: "#333",
  },
})
