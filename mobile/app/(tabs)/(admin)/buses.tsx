import { useMemo, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { Searchbar, List, IconButton, Text, FAB } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";
import { Loading } from "@/components/Loading";
import { useBuses } from "@/hooks/useBuses";
import { Bus } from "@/types/bus";
import { deleteBus } from "@/services/busService";
import { BUS_DELETED_ERROR, BUS_DELETED_SUCCESS } from "@/utils/messages";
import { BusForm } from "@/components/BusForm";
import { useModalManager } from "@/hooks/useModalManager";
import { CustomDialog } from "@/components/CustomDialog";

import Toast from "react-native-toast-message";

export default function BusScreen() {
  const { activeData, closeDeleteModal, isDeleteModalOpen, openDeleteModal, closeModal, isModalOpen, openModal } =
    useModalManager<Bus>();

  const { buses, loading: loadingBuses } = useBuses();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredBuses = useMemo(() => {
    if (!searchQuery) return buses;

    return buses.filter((bus) => bus.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [searchQuery, buses]);

  const handleConfirmDelete = async () => {
    try {
      await deleteBus(activeData!.id);

      Toast.show({
        type: "success",
        text1: BUS_DELETED_SUCCESS,
      });

      closeDeleteModal();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: BUS_DELETED_ERROR,
      });
    }
  };

  const renderItem = (bus: Bus) => {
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
        description={`Horários: ${bus?.schedule?.join(" | ")}`}
        left={(props) => <List.Icon {...props} icon="bus" />}
        right={() => (
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <IconButton icon="pencil" size={22} onPress={() => openModal(bus)} style={{ marginRight: 4 }} />
            <IconButton icon="delete" size={22} onPress={() => openDeleteModal(bus)} />
          </View>
        )}
      />
    );
  };

  if (loadingBuses) return <Loading />;

  return (
    <ThemedView style={{ paddingVertical: 20, paddingHorizontal: 10 }}>
      <Searchbar
        placeholder="Pesquisar ônibus"
        onChangeText={setSearchQuery}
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
        visible={isModalOpen}
        onDismiss={closeModal}
        title={activeData ? "Editar Ônibus" : "Novo Ônibus"}
        content={<BusForm bus={activeData} onCloseForm={closeModal} />}
        actions={[]}
      />

      <CustomDialog
        visible={isDeleteModalOpen}
        onDismiss={closeDeleteModal}
        title="Excluir Ônibus"
        content={<Text>Tem certeza que deseja excluir esse ônibus?</Text>}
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

      <FAB icon="plus" style={styles.fab} onPress={() => openModal(undefined)} />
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
