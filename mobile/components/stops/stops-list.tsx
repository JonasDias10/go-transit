import { Stop } from "@/types/stops"
import { Ionicons } from "@expo/vector-icons"
import { FlatList, View } from "react-native"
import { ActivityIndicator, IconButton, List, Text } from "react-native-paper"
import { Loading } from "../ui"

type Props = {
  stops: Stop[]
  loadingStops: boolean
  isFetchingNextPage: boolean
  onEndReached: VoidFunction
  onEditStop: (stop: Stop) => void
}

export function StopsList({ stops, loadingStops, onEditStop, isFetchingNextPage, onEndReached }: Props) {
  if (loadingStops) return <Loading />

  return (
    <FlatList
      data={stops}
      renderItem={({ item }) => <StopItem stop={item} onEditBus={() => onEditStop(item)} />}
      keyExtractor={(item) => item.id}
      ListFooterComponent={isFetchingNextPage ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null}
      onEndReachedThreshold={0.1}
      onEndReached={onEndReached}
      contentContainerStyle={{ flexGrow: 1 }}
      ListEmptyComponent={
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Ionicons name="bus-outline" size={64} color="#999" />

          <Text variant="bodyMedium" style={{ marginTop: 16, color: "#999" }}>
            Nenhuma parada encontrada.
          </Text>
        </View>
      }
    />
  )
}

type ItemProps = {
  stop: Stop
  onEditBus: VoidFunction
}

const StopItem = ({ stop, onEditBus }: ItemProps) => {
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
      title={stop?.name}
      description={`Criada em ${new Date(stop.created_at).toLocaleDateString("pt-BR")}`}
      left={(props) => <List.Icon {...props} icon="bus" />}
      right={() => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <IconButton icon="pencil" size={22} onPress={onEditBus} />
        </View>
      )}
    />
  )
}
