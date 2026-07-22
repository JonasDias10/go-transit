import { useModal } from "@/hooks"
import { deleteStop } from "@/services/stop-service"
import { Stop } from "@/types/stops"
import { FontAwesome5, Ionicons } from "@expo/vector-icons"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { FlatList, View } from "react-native"
import { ActivityIndicator, IconButton, List, Text } from "react-native-paper"
import Toast from "react-native-toast-message"
import { Dialog, Loading } from "../ui"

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
  const modal = useModal<Stop>()

  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: deleteStop,
    onSuccess: () => {
      modal.closeModal()

      queryClient.invalidateQueries({ queryKey: ["stops"], exact: false })

      Toast.show({
        type: "success",
        text1: "Parada excluída com sucesso!",
      })
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Erro ao excluir a parada.",
      })
    },
  })

  const handleDeleteStop = () => {
    if (!stop?.id) return

    deleteMutation.mutate(stop.id)
  }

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
        title={stop?.name}
        contentStyle={{ minWidth: 0 }}
        description={`Criada em ${new Date(stop.created_at).toLocaleDateString("pt-BR")}`}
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
              onPress={() => modal.openModal(stop)}
              disabled={deleteMutation.isPending}
            />
          </View>
        )}
      />

      <Dialog
        visible={modal.isModalOpen}
        onDismiss={modal.closeModal}
        title="Excluir Parada"
        content={<Text>Tem certeza que deseja excluir essa parada?</Text>}
        actions={[
          {
            label: "Cancelar",
            onPress: modal.closeModal,
            mode: "outlined",
          },
          {
            label: "Excluir",
            onPress: handleDeleteStop,
            isLoading: deleteMutation.isPending,
            mode: "contained",
          },
        ]}
      />
    </>
  )
}
