import { DriveSessionData, useTheme } from "@/hooks"
import { updateTakenSeats } from "@/services/bus-service"
import { formatSeconds } from "@/utils/format-time"
import { Ionicons } from "@expo/vector-icons"
import { useMutation } from "@tanstack/react-query"
import { useCallback, useState } from "react"
import { StyleSheet, View } from "react-native"
import { ActivityIndicator, IconButton, Text } from "react-native-paper"
import { BusLocationStatusBadge } from "./bus-location-status"
import { RouteActionButton } from "./route-action-button"

type Props = {
  isSessionInProgress: boolean
  toggleDriveSession: VoidFunction
  isStoppingRoute: boolean
  durationInSeconds?: number
  selectedData: DriveSessionData
}

export function RouteInfo({
  isSessionInProgress,
  isStoppingRoute,
  selectedData,
  toggleDriveSession,
  durationInSeconds = 0,
}: Props) {
  const { theme } = useTheme()

  const [takenSeats, setTakenSeats] = useState(selectedData.bus?.taken_seats || 0)

  const updateSeatsMutation = useMutation({
    mutationFn: updateTakenSeats,
    onMutate: () => {
      return { previousSeats: takenSeats }
    },
    onError: (_error, _variables, context) => {
      if (context?.previousSeats !== undefined) {
        setTakenSeats(context.previousSeats)
      }
    },
  })

  const handleIncrementTakenSeats = useCallback(() => {
    const maxSeats = selectedData.bus?.seats ?? 0

    if (!selectedData.bus?.id) return

    const busId = selectedData.bus.id

    setTakenSeats((prev) => {
      if (prev >= maxSeats) return prev

      const next = prev + 1

      updateSeatsMutation.mutate({
        busId,
        taken_seats: next,
      })

      return next
    })
  }, [selectedData.bus, updateSeatsMutation])

  const handleDecrementTakenSeats = useCallback(async () => {
    if (!selectedData.bus?.id) return

    const busId = selectedData.bus.id

    setTakenSeats((prev) => {
      if (prev <= 0) return prev

      const next = prev - 1

      updateSeatsMutation.mutate({
        busId,
        taken_seats: next,
      })

      return next
    })
  }, [selectedData?.bus?.id, updateSeatsMutation])

  return (
    <View style={styles.modalContainer}>
      <View
        style={{
          ...styles.container,
          backgroundColor: theme.colors.background,
          height: isSessionInProgress ? 284 : 80,
        }}
      >
        <RouteActionButton
          isSessionInProgress={isSessionInProgress}
          toggleDriveSession={toggleDriveSession}
          isStoppingRoute={isStoppingRoute}
        />

        {isSessionInProgress && (
          <View style={styles.content}>
            <Text>Rota: {selectedData.route?.name}</Text>

            <Text>Chegada: {formatSeconds(durationInSeconds)}</Text>

            <Text>
              Ônibus: {selectedData.bus?.name || "N/A"} - {selectedData.bus?.license_plate || "N/A"}
            </Text>

            <Text>
              Assentos: {takenSeats || 0} de {selectedData.bus?.seats}
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                marginTop: 2,
              }}
            >
              <Ionicons name="location-outline" size={14} color="#777" />
              <Text variant="bodySmall" numberOfLines={1}>
                {selectedData.route?.start_stop?.name || "Desconhecido"}
              </Text>

              <Ionicons name="arrow-forward-outline" size={14} color="#777" />

              <Ionicons name="flag-outline" size={14} color="#777" />
              <Text variant="bodySmall" numberOfLines={1}>
                {selectedData.route?.end_stop?.name || "Desconhecido"}
              </Text>
            </View>

            <BusLocationStatusBadge />

            <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6 }}>
              {updateSeatsMutation.isPending ? (
                <ActivityIndicator size="small" style={{ padding: 10 }} />
              ) : (
                <>
                  <IconButton
                    mode="contained"
                    icon="minus"
                    onPress={handleDecrementTakenSeats}
                    style={{ borderRadius: 10 }}
                    disabled={takenSeats <= 0}
                  />

                  <IconButton
                    mode="contained"
                    icon="plus"
                    onPress={handleIncrementTakenSeats}
                    style={{ borderRadius: 10 }}
                    disabled={takenSeats >= (selectedData.bus?.seats ?? 0)}
                  />
                </>
              )}
            </View>
          </View>
        )}
      </View>
    </View>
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
    flexDirection: "column",
    alignItems: "center",
    width: "100%",
  },
  content: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    width: "100%",
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 10,
    padding: 8,
    marginTop: 16,
  },
})
