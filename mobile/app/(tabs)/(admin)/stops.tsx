import { CustomDialog } from "@/components/CustomDialog";
import { DefaultZeroState } from "@/components/DefaultZeroState";
import { Loading } from "@/components/Loading";
import { StopForm } from "@/components/StopForm";
import { ThemedView } from "@/components/ThemedView";
import { useModalManager } from "@/hooks/useModalManager";
import { useRoutes } from "@/hooks/useRoutes";
import { useStops } from "@/hooks/useStops";
import { deleteStop } from "@/services/stopService";
import { Stop } from "@/types/stop";
import { STOP_DELETED_ERROR, STOP_DELETED_SUCCESS } from "@/utils/messages";
import { useMutation } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { FAB, IconButton, List, Searchbar, Text } from "react-native-paper";
import Toast from "react-native-toast-message";

export default function StopsScreen() {
  const { activeData, closeDeleteModal, isDeleteModalOpen, openDeleteModal, closeModal, isModalOpen, openModal } =
    useModalManager<Stop>();

  const { lat, lng } = useLocalSearchParams();

  const { stops, loadingStops, refreshStops } = useStops();
  const { routes, loadingRoutes } = useRoutes();

  const [searchQuery, setSearchQuery] = useState("");

  const deleteMutation = useMutation({
    mutationFn: (stopId: string) => deleteStop(stopId),
    onSuccess: () => {
      refreshStops();

      Toast.show({
        type: "success",
        text1: STOP_DELETED_SUCCESS,
      });
      closeDeleteModal();
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: STOP_DELETED_ERROR,
      });
    },
  });

  useEffect(() => {
    if (lat && lng) {
      const latitude = Number(lat);
      const longitude = Number(lng);

      openModal({
        id: "",
        name: "",
        latitude,
        longitude,
        routes: [],
        orderInRoute: 0,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lng]);

  const filteredStops = useMemo(() => {
    if (!searchQuery) return stops;

    return stops.filter((stop) => stop.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [stops, searchQuery]);

  const handleCloseModal = useCallback(() => {
    closeModal();
    refreshStops();
  }, [closeModal, refreshStops]);

  const handleConfirmDelete = useCallback(() => {
    deleteMutation.mutate(activeData!.id);
  }, [activeData, deleteMutation]);

  const getRouteName = useCallback(
    (busId: string) => {
      const route = routes.find(({ id }) => id === busId);
      return route ? route.name : "";
    },
    [routes],
  );

  const renderItem = (stop: Stop) => (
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
      description={`Rotas: ${stop?.routes?.map(({ id }) => getRouteName(id)).join(" | ")}`}
      left={(props) => <List.Icon {...props} icon="map-marker" />}
      right={() => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <IconButton icon="pencil" size={22} onPress={() => openModal(stop)} style={{ marginRight: 4 }} />
          <IconButton icon="delete" size={22} onPress={() => openDeleteModal(stop)} />
        </View>
      )}
    />
  );

  const renderForm = (
    <CustomDialog
      visible={isModalOpen}
      onDismiss={closeModal}
      title={activeData?.id ? "Editar Parada" : "Nova Parada"}
      content={<StopForm stop={activeData} onCloseForm={handleCloseModal} />}
      actions={[]}
    />
  );

  if (loadingStops || loadingRoutes) return <Loading />;

  if (stops.length === 0) {
    return (
      <DefaultZeroState
        title="Nenhuma parada cadastrada!"
        children={
          <View>
            {renderForm}
            <FAB icon="plus" style={styles.fab} onPress={() => openModal()} />
          </View>
        }
      />
    );
  }

  return (
    <ThemedView style={{ paddingVertical: 20, paddingHorizontal: 10 }}>
      <Searchbar
        placeholder="Pesquisar paradas"
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={{ marginBottom: 10, borderRadius: 8 }}
      />

      <FlatList
        data={filteredStops}
        renderItem={({ item }) => renderItem(item)}
        keyExtractor={(item) => item.id}
        onEndReached={() => {}}
        onEndReachedThreshold={0.1}
      />

      {renderForm}

      <CustomDialog
        visible={isDeleteModalOpen}
        onDismiss={closeDeleteModal}
        title="Excluir Parada"
        content={<Text>Tem certeza que deseja excluir essa parada?</Text>}
        actions={[
          {
            label: "Cancelar",
            onPress: closeDeleteModal,
            mode: "outlined",
          },
          {
            label: "Excluir",
            onPress: handleConfirmDelete,
            isLoading: deleteMutation.isPending,
            mode: "contained",
          },
        ]}
      />

      <FAB icon="plus" style={styles.fab} onPress={() => openModal()} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 0,
  },
});
