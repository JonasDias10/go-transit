import { useModal } from "@/hooks"
import { deleteBus } from "@/services/bus-service"
import { Bus } from "@/types/buses"
import { FontAwesome5, Ionicons } from "@expo/vector-icons"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useCallback } from "react"
import { FlatList, View } from "react-native"
import { ActivityIndicator, Chip, IconButton, List, Text } from "react-native-paper"
import Toast from "react-native-toast-message"
import { Dialog, Loading } from "../ui"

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
  const modal = useModal<Bus>()

  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: deleteBus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["buses"], exact: false })

      modal.closeModal()

      Toast.show({
        type: "success",
        text1: "Ônibus deletado com sucesso!",
      })
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Erro ao deletar o ônibus. Tente novamente.",
      })
    },
  })

  const handleDeleteBus = useCallback(() => {
    if (!bus?.id) return

    deleteMutation.mutate(bus.id)
  }, [bus.id, deleteMutation])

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
        title={bus?.name}
        contentStyle={{ minWidth: 0 }}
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
              onPress={() => modal.openModal(bus)}
              disabled={bus.on_route || deleteMutation.isPending}
            />
          </View>
        )}
      />

      <Dialog
        visible={modal.isModalOpen}
        onDismiss={modal.closeModal}
        title="Excluir Ônibus"
        content={<Text>Tem certeza que deseja excluir esse ônibus?</Text>}
        actions={[
          {
            label: "Cancelar",
            onPress: modal.closeModal,
            mode: "outlined",
          },
          {
            label: "Excluir",
            onPress: handleDeleteBus,
            isLoading: deleteMutation.isPending,
            mode: "contained",
          },
        ]}
      />
    </>
  )
}
