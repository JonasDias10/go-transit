import { Route } from "@/types/routes"
import { Ionicons } from "@expo/vector-icons"
import { FlatList, View } from "react-native"
import { ActivityIndicator, IconButton, List, Text } from "react-native-paper"
import { Loading } from "../ui"

type Props = {
  routes: Route[]
  loadingRoutes: boolean
  isFetchingNextPage: boolean
  onEndReached: VoidFunction
  onEditRoute: (route: Route) => void
}

export function RoutesList({ routes, loadingRoutes, isFetchingNextPage, onEndReached, onEditRoute }: Props) {
  if (loadingRoutes) return <Loading />

  return (
    <FlatList
      data={routes}
      renderItem={({ item }) => <RouteItem route={item} onEditBus={() => onEditRoute(item)} />}
      keyExtractor={(item) => item.id}
      ListFooterComponent={isFetchingNextPage ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null}
      onEndReachedThreshold={0.1}
      onEndReached={onEndReached}
      contentContainerStyle={{ flexGrow: 1 }}
      ListEmptyComponent={
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Ionicons name="bus" size={64} color="#999" />

          <Text variant="bodyMedium" style={{ marginTop: 16, color: "#999" }}>
            Nenhuma rota encontrada.
          </Text>
        </View>
      }
    />
  )
}

type ItemProps = {
  route: Route
  onEditBus: VoidFunction
}

const RouteItem = ({ route, onEditBus }: ItemProps) => {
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
      title={route?.name}
      left={(props) => <List.Icon {...props} icon="bus" />}
      right={() => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <IconButton icon="pencil" size={22} onPress={onEditBus} />
        </View>
      )}
    />
  )
}
