import { getAllStops } from "@/services/stopService";
import { Stop } from "@/types/stop";
import { StopType } from "@/types/stopForm";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import DraggableFlatList from "react-native-draggable-flatlist";
import { Checkbox, IconButton, ProgressBar, Text, TextInput } from "react-native-paper";

type Props = {
  orderedStops: StopType[];
  onDragEnd: (data: { data: StopType[] }) => void;
  onCheckboxStopsChange: (stop: Stop) => void;
};

export function StepStops({ orderedStops, onDragEnd, onCheckboxStopsChange }: Props) {
  const [search, setSearch] = useState("");
  const [stops, setStops] = useState<Stop[]>([]);
  const [loadingStops, setLoadingStops] = useState(true);

  useEffect(() => {
    setLoadingStops(true);
    getAllStops()
      .then((data) => setStops(data))
      .finally(() => setLoadingStops(false));
  }, []);

  const filterStops = useMemo(() => {
    if (!search) return stops;

    return stops.filter((stop) => stop.name.toLowerCase().includes(search.toLowerCase()));
  }, [search, stops]);

  const handleDragEnd = ({ data }: { data: StopType[] }) => {
    const reorderedStops = data.map((stop, index) => ({ ...stop, orderInRoute: index }));

    setStops(reorderedStops as Stop[]);

    const reorderedStopsFiltered = reorderedStops.filter((stop) => orderedStops.some((s) => s.id === stop.id));

    onDragEnd({ data: reorderedStopsFiltered });
  };

  return (
    <View>
      <TextInput
        mode="outlined"
        label="Buscar paradas"
        value={search}
        onChangeText={setSearch}
        style={{ marginBottom: 15 }}
      />
      <Text variant="titleMedium">Paradas:</Text>

      {loadingStops ? (
        <ProgressBar indeterminate style={{ marginVertical: 10 }} />
      ) : (
        <DraggableFlatList
          style={{ marginTop: 5, maxHeight: 200 }}
          data={filterStops}
          onDragEnd={handleDragEnd}
          renderItem={({ item, drag }) => (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <Text style={{ flex: 1 }}>{item.name}</Text>
              <Checkbox
                status={orderedStops.some((stop) => stop.id === item.id) ? "checked" : "unchecked"}
                onPress={() => onCheckboxStopsChange(item)}
              />

              <IconButton icon="drag" size={22} onLongPress={drag} />
            </View>
          )}
          keyExtractor={(item) => item.id}
        />
      )}

      <Text variant="bodyMedium" style={{ marginBottom: 15, color: "red" }}>
        {orderedStops.length < 2 && "Selecione pelo menos duas paradas"}
      </Text>
    </View>
  );
}
