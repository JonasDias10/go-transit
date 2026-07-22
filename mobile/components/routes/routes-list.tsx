import { useModal } from "@/hooks"
import { deleteRoute } from "@/services/route-service"
import { Route } from "@/types/routes"
import { FontAwesome5, Ionicons } from "@expo/vector-icons"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useCallback } from "react"
import { FlatList, View } from "react-native"
import { ActivityIndicator, IconButton, List, Text } from "react-native-paper"
import Toast from "react-native-toast-message"
import { Dialog, Loading } from "../ui"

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
  const modal = useModal<Route>()

  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: deleteRoute,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["routes"], exact: false })

      modal.closeModal()

      Toast.show({
        type: "success",
        text1: "Rota deletada com sucesso!",
      })
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Erro ao deletar a rota. Tente novamente.",
      })
    },
  })

  const handleDeleteRoute = useCallback(() => {
    if (!route?.id) return

    deleteMutation.mutate(route.id)
  }, [route?.id, deleteMutation])

  return (
    <>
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
        contentStyle={{ minWidth: 0 }}
        left={(props) => <List.Icon {...props} icon="bus" />}
        right={() => (
          <View style={{ alignItems: "center", gap: 0 }}>
            <IconButton
              icon={({ size, color }) => <FontAwesome5 name="edit" size={size} color={color} />}
              size={20}
              containerColor="#BBDEFB"
              style={{ marginTop: 0, borderRadius: 4 }}
              onPress={onEditBus}
            />

            <IconButton
              icon="delete"
              size={20}
              containerColor="#FFCDD2"
              style={{ marginTop: 0, borderRadius: 4 }}
              onPress={() => modal.openModal(route)}
              disabled={deleteMutation.isPending}
            />
          </View>
        )}
      />

      <Dialog
        visible={modal.isModalOpen}
        onDismiss={modal.closeModal}
        title="Excluir Rota"
        content={<Text>Tem certeza que deseja excluir essa rota?</Text>}
        actions={[
          {
            label: "Cancelar",
            onPress: modal.closeModal,
            mode: "outlined",
          },
          {
            label: "Excluir",
            onPress: handleDeleteRoute,
            isLoading: deleteMutation.isPending,
            mode: "contained",
          },
        ]}
      />
    </>
  )
}
