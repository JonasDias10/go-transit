import { Bus } from "@/types/buses"
import { Ionicons } from "@expo/vector-icons"
import { FlatList, View } from "react-native"
import { ActivityIndicator, Chip, IconButton, List, Text } from "react-native-paper"
import { Loading } from "../ui"

type Props = {
  buses: Bus[]
  loadingBuses: boolean
  isFetchingNextPage: boolean
  onEndReached: VoidFunction
  onEditBus: (bus: Bus) => void
}

export function BusesList({ buses, loadingBuses, onEditBus, isFetchingNextPage, onEndReached }: Props) {
  if (loadingBuses) return <Loading />

  return (
    <FlatList
      data={buses}
      renderItem={({ item }) => <BusItem bus={item} onEditBus={() => onEditBus(item)} />}
      keyExtractor={(item) => item.id}
      ListFooterComponent={isFetchingNextPage ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null}
      onEndReachedThreshold={0.1}
      onEndReached={onEndReached}
      contentContainerStyle={{ flexGrow: 1 }}
      ListEmptyComponent={
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Ionicons name="bus-outline" size={64} color="#999" />

          <Text variant="bodyMedium" style={{ marginTop: 16, color: "#999" }}>
            Nenhum ônibus encontrado.
          </Text>
        </View>
      }
    />
  )
}

type ItemProps = {
  bus: Bus
  onEditBus: VoidFunction
}

const BusItem = ({ bus, onEditBus }: ItemProps) => {
  return (
    <List.Item
      style={{
        borderColor: "#E0E0E0",
        borderWidth: 1,
        marginBottom: 5,
        borderRadius: 10,
        flexDirection: "row",
        justifyContent: "space-between",
      }}
      title={bus?.name}
      description={
        <View style={{ marginTop: 4, gap: 4 }}>
          <Text>Placa: {bus.license_plate}</Text>
          <Text>Capacidade: {bus.seats} assentos</Text>

          <Chip
            mode="outlined"
            style={{
              alignSelf: "flex-start",
              backgroundColor: bus.on_route ? "#FFAB00" : "#C8E6C9",
            }}
            textStyle={{
              color: bus.on_route ? "#000" : "#256029",
              fontWeight: "bold",
            }}
          >
            {bus.on_route ? "Em rota" : "Disponível"}
          </Chip>
        </View>
      }
      left={(props) => <List.Icon {...props} icon="bus" />}
      right={() => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <IconButton icon="pencil" size={22} onPress={onEditBus} />
        </View>
      )}
    />
  )
}
