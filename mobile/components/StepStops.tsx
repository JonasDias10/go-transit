import { useTheme } from "@/hooks/useTheme";
import { getAllStops } from "@/services/stopService";
import { Stop } from "@/types/stop";
import { StopType } from "@/types/stopForm";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import DraggableFlatList, { ScaleDecorator } from "react-native-draggable-flatlist";
import { TouchableOpacity } from "react-native-gesture-handler";
import { Checkbox, IconButton, ProgressBar, Text, TextInput } from "react-native-paper";

type Props = {
  orderedStops: StopType[];
  onDragEnd: (data: { data: StopType[] }) => void;
  onCheckboxStopsChange: (stop: Stop) => void;
};

export function StepStops({ orderedStops, onDragEnd, onCheckboxStopsChange }: Props) {
  const { isDarkTheme, theme } = useTheme();

  const [search, setSearch] = useState("");
  const [stops, setStops] = useState<Stop[]>([]);
  const [loadingStops, setLoadingStops] = useState(true);

  useEffect(() => {
    setLoadingStops(true);

    getAllStops()
      .then((data) => {
        const orderedStopsMap = new Map(orderedStops.map((stop) => [stop.id, stop.orderInRoute]));

        const sortedStops = data.sort((a, b) => {
          const orderA = orderedStopsMap.get(a.id) ?? Infinity;
          const orderB = orderedStopsMap.get(b.id) ?? Infinity;
          return orderA - orderB;
        });

        setStops(sortedStops);
      })
      .finally(() => setLoadingStops(false));

    // eslint-disable-next-line react-hooks/exhaustive-deps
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
            <ScaleDecorator>
              <TouchableOpacity onLongPress={drag}>
                <View
                  style={{
                    borderColor: "#E0E0E0",
                    backgroundColor: isDarkTheme ? theme.colors.surface : theme.colors.background,
                    borderWidth: 1,
                    borderRadius: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 10,
                    padding: 4,
                  }}
                >
                  <Text style={{ flex: 1 }}>{item.name}</Text>
                  <Checkbox
                    status={orderedStops.some((stop) => stop.id === item.id) ? "checked" : "unchecked"}
                    onPress={() => onCheckboxStopsChange(item)}
                  />

                  <IconButton icon="drag" size={22} />
                </View>
              </TouchableOpacity>
            </ScaleDecorator>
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
