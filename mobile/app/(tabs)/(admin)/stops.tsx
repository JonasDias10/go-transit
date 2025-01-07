import { useEffect, useMemo, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { Searchbar, List, IconButton, FAB, Text } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";
import { Loading } from "@/components/Loading";
import { useStops } from "@/hooks/useStops";
import { Stop } from "@/types/stop";
import { useBuses } from "@/hooks/useBuses";
import { deleteStop } from "@/services/stopService";
import { useLocalSearchParams } from "expo-router";
import { STOP_DELETED_ERROR, STOP_DELETED_SUCCESS } from "@/utils/messages";
import { StopForm } from "@/components/StopForm";
import { CustomDialog } from "@/components/CustomDialog";
import { useModalManager } from "@/hooks/useModalManager";

import Toast from "react-native-toast-message";

export default function StopsScreen() {
  const { activeData, closeDeleteModal, isDeleteModalOpen, openDeleteModal, closeModal, isModalOpen, openModal } =
    useModalManager<Stop>();

  const { lat, lng } = useLocalSearchParams();

  const { stops, loading: loadingStops } = useStops();
  const { buses, loading: loadingBuses } = useBuses();

  const [searchQuery, setSearchQuery] = useState("");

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
      });
    }
  }, [lat, lng]);

  const filteredStops = useMemo(() => {
    if (!searchQuery) return stops;

    return stops.filter((stop) => stop.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [stops, searchQuery]);

  const handleConfirmDelete = async () => {
    try {
      await deleteStop(activeData!.id);

      Toast.show({
        type: "success",
        text1: STOP_DELETED_SUCCESS,
      });

      closeDeleteModal();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: STOP_DELETED_ERROR,
      });
    }
  };

  const getBusName = (busId: string) => {
    const bus = buses.find((bus) => bus.id === busId);
    return bus ? bus.name : "";
  };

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
      description={`Ônibus: ${stop?.routes?.map(({ buses }) => buses?.map(({ id }) => getBusName(id))).join(" | ")}`}
      left={(props) => <List.Icon {...props} icon="map-marker" />}
      right={() => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <IconButton icon="pencil" size={22} onPress={() => openModal(stop)} style={{ marginRight: 4 }} />
          <IconButton icon="delete" size={22} onPress={() => openDeleteModal(stop)} />
        </View>
      )}
    />
  );

  if (loadingStops || loadingBuses) return <Loading />;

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

      <CustomDialog
        visible={isModalOpen}
        onDismiss={closeModal}
        title={activeData?.id ? "Editar Parada" : "Nova Parada"}
        content={<StopForm stop={activeData} onCloseForm={closeModal} />}
        actions={[]}
      />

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
