import { useEffect, useState } from "react";
import { FlatList, View } from "react-native";
import { Searchbar, List, IconButton, Dialog, Portal, Button, Text } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";
import { Loading } from "@/components/Loading";
import { useStops } from "@/hooks/useStops";
import { Stop } from "@/types/stop";
import { useBuses } from "@/hooks/useBuses";

export default function StopsScreen() {
  const { stops, loading: loadingStops } = useStops();
  const { buses, loading: loadingBuses } = useBuses();

  const [searchQuery, setSearchQuery] = useState("");
  const [filteredStops, setFilteredStops] = useState<Stop[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedStop, setSelectedStop] = useState<Stop | null>(null);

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

  const handleCloseModal = () => {
    setSelectedStop(null);
    setModalVisible(false);
  };

  const handleDeleteStop = (stopId: string) => {};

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
          <Dialog.Title>Editar Parada</Dialog.Title>
          <Dialog.Content>
            <Text>Editar informações da parada {selectedStop?.title}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={handleCloseModal}>Fechar</Button>
            <Button onPress={() => {}}>Salvar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ThemedView>
  );
}
