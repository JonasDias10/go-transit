import { useEffect, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { Searchbar, List, IconButton, Text, FAB } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";
import { Loading } from "@/components/Loading";
import { useBuses } from "@/hooks/useBuses";
import { Bus } from "@/types/bus";
import { deleteBus } from "@/services/busService";
import { BUS_DELETED_ERROR, BUS_DELETED_SUCCESS } from "@/utils/messages";
import { BusForm } from "@/components/BusForm";
import { CustomDialog } from "@/components/CustomDialog";

import Toast from "react-native-toast-message";

export default function BusScreen() {
  const { buses, loading: loadingBuses } = useBuses();
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredBuses, setFilteredBuses] = useState<Bus[]>([]);
  const [modalVisibleModify, setModalVisibleModify] = useState(false);
  const [modalVisibleDelete, setModalVisibleDelete] = useState(false);
  const [selectedBus, setSelectedBus] = useState<Bus | undefined>(undefined);

  useEffect(() => {
    setFilteredBuses(buses);
  }, [buses]);

  const onSearchQueryChange = (query: string) => {
    setSearchQuery(query);

    if (!query) {
      return setFilteredBuses(buses);
    }

    const filtered = buses.filter((bus) => bus.name.toLowerCase().includes(query.toLowerCase()));
    setFilteredBuses(filtered);
  };

  const handleEditBus = (bus: Bus) => {
    setSelectedBus(bus);
    setModalVisibleModify(true);
  };

  const handleAddBus = () => {
    setSelectedBus(undefined);
    setModalVisibleModify(true);
  };

  const handleCloseModalModify = () => {
    setSelectedBus(undefined);
    setModalVisibleModify(false);
  };

  const handleDeleteBus = (bus: Bus) => {
    setSelectedBus(bus);
    setModalVisibleDelete(true);
  };

  const handleCloseDeleteModal = () => {
    setSelectedBus(undefined);
    setModalVisibleDelete(false);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteBus(selectedBus!.id);

      Toast.show({
        type: "success",
        text1: BUS_DELETED_SUCCESS,
      });

      handleCloseDeleteModal();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: BUS_DELETED_ERROR,
      });
    }
  };

  const renderItem = (bus: Bus) => (
    <List.Item
      style={{
        borderColor: "#E0E0E0",
        borderWidth: 1,
        marginBottom: 5,
        borderRadius: 10,
        flexDirection: "row",
        justifyContent: "space-between",
      }}
      title={bus.name}
      description={`Horários: ${bus.schedule.join(" | ")}`}
      left={(props) => <List.Icon {...props} icon="bus" />}
      right={() => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <IconButton icon="pencil" size={22} onPress={() => handleEditBus(bus)} style={{ marginRight: 4 }} />
          <IconButton icon="delete" size={22} onPress={() => handleDeleteBus(bus)} />
        </View>
      )}
    />
  );

  if (loadingBuses) return <Loading />;

  return (
    <ThemedView style={{ paddingVertical: 20, paddingHorizontal: 10 }}>
      <Searchbar
        placeholder="Pesquisar ônibus"
        onChangeText={onSearchQueryChange}
        value={searchQuery}
        style={{ marginBottom: 10, borderRadius: 8 }}
      />

      <FlatList
        data={filteredBuses}
        renderItem={({ item }) => renderItem(item)}
        keyExtractor={(item) => item.id}
        onEndReached={() => {}}
        onEndReachedThreshold={0.1}
      />

      <CustomDialog
        visible={modalVisibleModify}
        onDismiss={handleCloseModalModify}
        title={selectedBus ? "Editar Ônibus" : "Novo Ônibus"}
        content={<BusForm bus={selectedBus} onCloseForm={handleCloseModalModify} />}
        actions={[]}
      />

      <CustomDialog
        visible={modalVisibleDelete}
        onDismiss={handleCloseDeleteModal}
        title="Excluir Ônibus"
        content={<Text>Tem certeza que deseja excluir esse ônibus?</Text>}
        actions={[
          {
            label: "Cancelar",
            onPress: handleCloseDeleteModal,
            mode: "outlined",
          },
          {
            label: "Excluir",
            onPress: handleConfirmDelete,
            mode: "contained",
          },
        ]}
      />

      <FAB icon="plus" style={styles.fab} onPress={handleAddBus} />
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
