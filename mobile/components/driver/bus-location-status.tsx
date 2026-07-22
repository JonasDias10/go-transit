import { useBusLocationStatus, useElapsedSeconds } from "@/hooks"
import { formatSeconds } from "@/utils/format-time"
import { StyleSheet, View } from "react-native"
import { Text } from "react-native-paper"

const LIVE_THRESHOLD_SECONDS = 15
const DELAYED_THRESHOLD_SECONDS = 30

export function BusLocationStatusBadge() {
  const { lastConfirmedAt, lastErrorAt } = useBusLocationStatus()

  const elapsedSeconds = useElapsedSeconds(lastConfirmedAt)

  const lastConfirmedAtMs = lastConfirmedAt ? new Date(lastConfirmedAt).getTime() : null
  const failedSinceLastConfirmation = !!lastErrorAt && (!lastConfirmedAtMs || lastErrorAt > lastConfirmedAtMs)

  if (elapsedSeconds === null) {
    return (
      <View style={[styles.chip, { borderColor: "#aaa" }]}>
        <View style={[styles.dot, { backgroundColor: "#aaa" }]} />
        <Text variant="labelSmall" style={{ color: "#777" }}>
          Enviando...
        </Text>
      </View>
    )
  }

  const color = failedSinceLastConfirmation
    ? "#e74c3c"
    : elapsedSeconds <= LIVE_THRESHOLD_SECONDS
      ? "#2ecc71"
      : elapsedSeconds <= DELAYED_THRESHOLD_SECONDS
        ? "#f1c40f"
        : "#e74c3c"

  const label = failedSinceLastConfirmation
    ? `Falha há ${formatSeconds(elapsedSeconds)}`
    : `Ao vivo há ${formatSeconds(elapsedSeconds)}`

  return (
    <View style={[styles.chip, { borderColor: color }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text variant="labelSmall" style={{ color }} numberOfLines={1}>
        {label}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 4,
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
})
