import { useEffect, useState } from "react";
import { Alert, FlatList, StyleSheet, View } from "react-native";
import { Searchbar, List, IconButton, Dialog, Portal, Button, Text, FAB } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";
import { Loading } from "@/components/Loading";
import { useBuses } from "@/hooks/useBuses";
import { Bus } from "@/types/bus";
import { deleteBus } from "@/services/busService";
import { BUS_DELETED_ERROR, BUS_DELETED_SUCCESS } from "@/utils/messages";

import Toast from "react-native-toast-message";
import BusForm from "@/components/busForm";

export default function BusScreen() {
  const { buses, loading: loadingBuses } = useBuses();
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredBuses, setFilteredBuses] = useState<Bus[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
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
    setModalVisible(true);
  };

  const handleAddBus = () => {
    setSelectedBus(undefined);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setSelectedBus(undefined);
    setModalVisible(false);
  };

  const handleDeleteBus = (busId: string) => {
    Alert.alert("Excluir ônibus", "Tem certeza que deseja excluir esse ônibus?", [
      {
        text: "Cancelar",
        style: "cancel",
      },
      {
        text: "Excluir",
        onPress: async () => {
          try {
            await deleteBus(busId);

            Toast.show({
              type: "success",
              text1: BUS_DELETED_SUCCESS,
            });
          } catch (error) {
            Toast.show({
              type: "error",
              text1: BUS_DELETED_ERROR,
            });
          }
        },
        style: "destructive",
      },
    ]);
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
          <IconButton icon="delete" size={22} onPress={() => handleDeleteBus(bus.id)} />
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

      <Portal>
        <Dialog visible={modalVisible} onDismiss={handleCloseModal}>
          <Dialog.Title>{selectedBus ? "Editar Ônibus" : "Novo Ônibus"}</Dialog.Title>
          <Dialog.Content>
            <BusForm bus={selectedBus} onCloseForm={handleCloseModal} />
          </Dialog.Content>
        </Dialog>
      </Portal>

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
