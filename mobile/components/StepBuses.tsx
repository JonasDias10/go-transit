import { getAllBuses } from "@/services/busService";
import { Bus } from "@/types/bus";
import { useEffect, useMemo, useState } from "react";
import { FlatList, View } from "react-native";
import { Checkbox, ProgressBar, Text, TextInput } from "react-native-paper";

type Props = {
  erroMessage?: string;
  onCheckboxBusesChange: (id: string) => void;
  getValues: any;
};

export function StepBuses({ erroMessage, onCheckboxBusesChange, getValues }: Props) {
  const [search, setSearch] = useState("");
  const [loadingBuses, setLoadingBuses] = useState(false);
  const [buses, setBuses] = useState<Bus[]>([]);

  useEffect(() => {
    setLoadingBuses(true);
    getAllBuses()
      .then((data) => setBuses(data))
      .catch((err) => console.error(err))
      .finally(() => setLoadingBuses(false));
  }, []);

  const filterBuses = useMemo(() => {
    if (!search) return buses;
    return buses.filter((bus) => bus.name.toLowerCase().includes(search.toLowerCase()));
  }, [buses, search]);

  return (
    <View>
      <TextInput
        mode="outlined"
        label="Buscar ônibus"
        value={search}
        onChangeText={setSearch}
        style={{ marginBottom: 15 }}
      />
      <Text variant="titleMedium">Ônibus:</Text>

      {loadingBuses ? (
        <ProgressBar indeterminate style={{ marginVertical: 10 }} />
      ) : (
        <FlatList
          style={{ marginTop: 5, maxHeight: 200 }}
          data={filterBuses}
          renderItem={({ item }) => (
            <View
              style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}
            >
              <Text style={{ flex: 1 }}>{item.name}</Text>
              <Checkbox
                status={getValues("buses").includes(item.id) ? "checked" : "unchecked"}
                onPress={() => onCheckboxBusesChange(item.id)}
              />
            </View>
          )}
          keyExtractor={(item) => item.id}
        />
      )}

      <Text variant="bodyMedium" style={{ marginBottom: 15, color: "red" }}>
        {erroMessage}
      </Text>
    </View>
  );
}
