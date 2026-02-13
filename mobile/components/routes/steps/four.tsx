import { useTheme } from "@/hooks"
import { Nullable } from "@/types/app"
import { Bus } from "@/types/buses"
import { RouteScheduleInput } from "@/types/routes"
import { Stop } from "@/types/stops"
import { fTime } from "@/utils/format-time"
import { generateUUID } from "@/utils/uuid"
import { useCallback } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { Pressable, ScrollView, View } from "react-native"
import { Text, TextInput } from "react-native-paper"

export function FourStep() {
  const { theme } = useTheme()
  const {
    setValue,
    formState: { errors },
  } = useFormContext()

  const buses: Bus[] = useWatch({ name: "buses" })
  const stops: Stop[] = useWatch({ name: "stops" })
  const schedules: RouteScheduleInput[] = useWatch({ name: "schedules" })

  const setSchedule = useCallback(
    (scheduleId: string, time: string) => {
      const updated = schedules.map((s) => (s.id === scheduleId ? { ...s, scheduled_time: time } : s))
      setValue("schedules", updated, { shouldValidate: true })
    },
    [schedules, setValue],
  )

  const addSchedule = useCallback(
    (busId: string, stopId: string) => {
      const newSchedule: RouteScheduleInput = {
        id: generateUUID(),
        bus_id: busId,
        stop_id: stopId,
        scheduled_time: fTime(new Date().toTimeString()),
      }

      setValue("schedules", [...schedules, newSchedule], { shouldValidate: true })
    },
    [schedules, setValue],
  )

  const getSchedules = useCallback(
    (busId: string, stopId: string) =>
      schedules.filter((scheduleItem) => scheduleItem.bus_id === busId && scheduleItem.stop_id === stopId),
    [schedules],
  )

  const isInvalidTime = useCallback((time: string) => !time.match(/^([01]\d|2[0-3]):([0-5]\d)$/), [])

  const errorMessage = errors.schedules?.message as Nullable<string>

  return (
    <ScrollView style={{ padding: 10, maxHeight: "84%" }}>
      {buses.map((bus) => (
        <View key={bus.id} style={{ marginBottom: 20 }}>
          <Text style={{ fontWeight: "bold", marginBottom: 6 }}>{bus.name}</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: "row" }}>
              {stops.map((stop) => {
                const stopSchedules = getSchedules(bus.id, stop.id)

                return (
                  <View
                    key={stop.id}
                    style={{
                      width: 120,
                      marginRight: 12,
                      borderWidth: 1,
                      borderColor: "#ccc",
                      borderRadius: 6,
                      padding: 4,
                    }}
                  >
                    <Text style={{ fontWeight: "bold", marginBottom: 4 }}>{stop.name}</Text>

                    <ScrollView style={{ maxHeight: 120 }}>
                      {stopSchedules.map((schedule) => {
                        return (
                          <TextInput
                            key={schedule.id}
                            value={schedule.scheduled_time}
                            onChangeText={(text) => setSchedule(String(schedule.id), text)}
                            placeholder="HH:mm"
                            keyboardType="default"
                            style={{
                              borderWidth: 1,
                              borderColor: isInvalidTime(schedule.scheduled_time) ? theme.colors.error : "#ccc",
                              borderRadius: 6,
                              height: 40,
                              marginBottom: 4,
                            }}
                          />
                        )
                      })}
                    </ScrollView>

                    <Pressable onPress={() => addSchedule(bus.id, stop.id)}>
                      <Text style={{ color: theme.colors.primary, marginTop: 4 }}>+ Horário</Text>
                    </Pressable>
                  </View>
                )
              })}
            </View>
          </ScrollView>
        </View>
      ))}

      {errorMessage && <Text style={{ color: theme.colors.error, marginTop: 10 }}>{errorMessage}</Text>}
    </ScrollView>
  )
}
