import { useEffect, useState } from "react";
import { Alert, FlatList, StyleSheet, View } from "react-native";
import { Searchbar, List, IconButton, Dialog, Portal, Button, FAB } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";
import { Loading } from "@/components/Loading";
import { useStops } from "@/hooks/useStops";
import { Stop } from "@/types/stop";
import { useBuses } from "@/hooks/useBuses";
import { deleteStop } from "@/services/stopService";
import { useLocalSearchParams } from "expo-router";
import { STOP_DELETED_ERROR, STOP_DELETED_SUCCESS } from "@/utils/messages";

import StopForm from "@/components/stopForm";
import Toast from "react-native-toast-message";

export default function StopsScreen() {
  const { lat, lng } = useLocalSearchParams();

  const { stops, loading: loadingStops } = useStops();
  const { buses, loading: loadingBuses } = useBuses();

  const [searchQuery, setSearchQuery] = useState("");
  const [filteredStops, setFilteredStops] = useState<Stop[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedStop, setSelectedStop] = useState<Stop | undefined>(undefined);

  useEffect(() => {
    if (lat && lng) {
      const latitude = Number(lat);
      const longitude = Number(lng);

      setSelectedStop({
        id: "",
        title: "",
        latitude,
        longitude,
        buses: [],
      });

      setModalVisible(true);
    }
  }, [lat, lng]);

  useEffect(() => {
    setFilteredStops(stops);
  }, [stops]);

  const onSearchQueryChange = (query: string) => {
    setSearchQuery(query);

    if (!query) {
      return setFilteredStops(stops);
    }

    const filtered = stops.filter((stop) => stop.title.toLowerCase().includes(query.toLowerCase()));
    setFilteredStops(filtered);
  };

  const handleEditStop = (stop: Stop) => {
    setSelectedStop(stop);
    setModalVisible(true);
  };

  const handleAddStop = () => {
    setSelectedStop(undefined);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setSelectedStop(undefined);
    setModalVisible(false);
  };

  const handleDeleteStop = (stopId: string) => {
    Alert.alert("Excluir Parada", "Tem certeza que deseja excluir essa parada?", [
      {
        text: "Cancelar",
        style: "cancel",
      },
      {
        text: "Excluir",
        onPress: async () => {
          try {
            await deleteStop(stopId);
            Toast.show({
              type: "success",
              text1: STOP_DELETED_SUCCESS,
            });
          } catch (error) {
            Toast.show({
              type: "error",
              text1: STOP_DELETED_ERROR,
            });
          }
        },
        style: "destructive",
      },
    ]);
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
      title={stop.title}
      description={`Ônibus: ${stop.buses.map((bus) => getBusName(bus.id)).join(", ")}`}
      left={(props) => <List.Icon {...props} icon="map-marker" />}
      right={() => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <IconButton icon="pencil" size={22} onPress={() => handleEditStop(stop)} style={{ marginRight: 4 }} />
          <IconButton icon="delete" size={22} onPress={() => handleDeleteStop(stop.id)} />
        </View>
      )}
    />
  );

  if (loadingStops || loadingBuses) return <Loading />;

  return (
    <ThemedView style={{ paddingVertical: 20, paddingHorizontal: 10 }}>
      <Searchbar
        placeholder="Pesquisar paradas"
        onChangeText={onSearchQueryChange}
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

      <Portal>
        <Dialog visible={modalVisible} onDismiss={handleCloseModal}>
          <Dialog.Title>{selectedStop?.id ? "Editar Parada" : "Nova Parada"}</Dialog.Title>
          <Dialog.Content>
            <StopForm stop={selectedStop} onCloseForm={handleCloseModal} />
          </Dialog.Content>
        </Dialog>
      </Portal>

      <FAB icon="plus" style={styles.fab} onPress={handleAddStop} />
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
