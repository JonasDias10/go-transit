import { BusWithSchedules } from "@/types/buses"
import { formatSeconds, fTime } from "@/utils/format-time"
import { Ionicons } from "@expo/vector-icons"
import { useMemo } from "react"
import { StyleSheet, View } from "react-native"
import { Text } from "react-native-paper"

type Props = {
  bus: BusWithSchedules
}

export function BusCard({ bus }: Props) {
  const { name, eta_to_next_stop_in_seconds, schedules, on_route } = bus

  const sortedSchedules = useMemo(() => [...schedules].sort((a, b) => a.localeCompare(b)), [schedules])

  const busETAStatus = useMemo(() => {
    if (!on_route) return "Fora de Rota"

    const eta = formatSeconds(eta_to_next_stop_in_seconds)

    return `Em rota - ETA: ${eta}`
  }, [eta_to_next_stop_in_seconds, on_route])

  return (
    <View style={[styles.card, { borderColor: on_route ? "#2ecc71" : "#aaa" }]}>
      <View style={styles.left}>
        <Ionicons name="bus" size={28} color={on_route ? "#2ecc71" : "#aaa"} />

        <View>
          <Text style={styles.title}>{name}</Text>
          <Text style={styles.sub}>{busETAStatus}</Text>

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
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    marginBottom: 6,
  },
  left: {
    flexDirection: "row",
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  sub: {
    fontSize: 12,
    color: "#666",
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
  more: {
    fontSize: 12,
    color: "#888",
  },
})
