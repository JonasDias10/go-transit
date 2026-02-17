import { JourneyRoute } from "@/hooks"
import { Nullable } from "@/types/app"
import { NearbyStop } from "@/types/nearby"
import * as Location from "expo-location"
import { useCallback, useMemo, useState } from "react"
import { FlatList, Keyboard, StyleSheet, View } from "react-native"
import { List, Text, TextInput } from "react-native-paper"

type Props = {
  stops: NearbyStop[]
  onFetchRoute: (journey: JourneyRoute) => void
  userLocation: Nullable<Location.LocationObject>
  onClearRoute: VoidFunction
}

export function TransitStopSearcher({ stops, onFetchRoute, onClearRoute, userLocation }: Props) {
  const [selectedStop, setSelectedStop] = useState<Nullable<NearbyStop>>(null)
  const [query, setQuery] = useState("")
  const [focused, setFocused] = useState(false)

  const filteredStops = useMemo(() => {
    if (query.length < 2) return []

    const q = query.toLowerCase()

    return stops.filter((stop) => stop.name.toLowerCase().includes(q))
  }, [query, stops])

  const handleSelectStop = useCallback(
    (stop: NearbyStop) => {
      if (!userLocation?.coords) return

      setSelectedStop(stop)
      setQuery(stop.name)
      setFocused(false)
      Keyboard.dismiss()

      onFetchRoute({
        begin: {
          latitude: userLocation.coords.latitude,
          longitude: userLocation.coords.longitude,
        },
        end: {
          latitude: stop.latitude,
          longitude: stop.longitude,
        },
        profile: "foot",
      })
    },
    [onFetchRoute, userLocation],
  )

  const handleClear = useCallback(() => {
    setQuery("")
    setSelectedStop(null)
    onClearRoute()
  }, [onClearRoute])

  return (
    <View style={styles.container}>
      <TextInput
        label="Para onde você quer ir?"
        mode="outlined"
        value={query}
        onChangeText={setQuery}
        onFocus={() => setFocused(true)}
        right={selectedStop ? <TextInput.Icon icon="close" onPress={handleClear} /> : <TextInput.Icon icon="magnify" />}
      />

      {focused && query.length >= 2 && (
        <View style={styles.dropdown}>
          <FlatList
            keyboardShouldPersistTaps="handled"
            data={filteredStops}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <List.Item
                title={item.name}
                onPress={() => handleSelectStop(item)}
                left={(props) => <List.Icon {...props} icon="map-marker" />}
                right={(props) => <List.Icon {...props} icon="chevron-right" />}
              />
            )}
            ListEmptyComponent={
              <View style={{ alignItems: "center", padding: 12 }}>
                <Text variant="bodyMedium">Nenhuma parada encontrada para este termo.</Text>
              </View>
            }
          />
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 30,
    left: 0,
    width: "100%",
    zIndex: 20,
    paddingHorizontal: "3%",
  },
  dropdown: {
    marginTop: 6,
    backgroundColor: "#fff",
    borderRadius: 8,
    maxHeight: 240,
    elevation: 4,
  },
  empty: {
    padding: 12,
    textAlign: "center",
    color: "#777",
  },
})
