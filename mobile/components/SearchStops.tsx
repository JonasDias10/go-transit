import { Stop } from "@/types/stop";
import React, { useCallback, useMemo, useState } from "react";
import { FlatList, Keyboard, View } from "react-native";
import { List, TextInput } from "react-native-paper";

type Props = {
  stops: Stop[];
  setSelectedStop: React.Dispatch<React.SetStateAction<Stop | null>>;
};

export function SearchStops({ stops, setSelectedStop }: Props) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredStops = useMemo(() => {
    if (!searchQuery) return [];
    return stops.filter((stop) => stop.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [searchQuery, stops]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleSelectStop = useCallback(
    (stop: Stop) => {
      setSelectedStop((prev) => (prev?.id === stop.id ? null : stop));
      setSearchQuery("");
      Keyboard.dismiss();
    },
    [setSelectedStop],
  );

  const renderItem = (stop: Stop) => (
    <List.Item
      onPress={() => handleSelectStop(stop)}
      style={{
        marginBottom: 5,
        flexDirection: "row",
        justifyContent: "space-between",
      }}
      title={stop.name}
      left={(props) => <List.Icon {...props} icon="map-marker" />}
      right={(props) => <List.Icon {...props} icon="chevron-right" />}
    />
  );

  return (
    <View style={{ position: "absolute", top: 100, left: 0, zIndex: 1, width: "100%" }}>
      <TextInput
        label="Onde Deseja Ir?"
        mode="outlined"
        value={searchQuery}
        onChangeText={handleSearch}
        style={{ width: "94%", marginHorizontal: "auto" }}
        right={<TextInput.Icon icon="magnify" />}
      />

      {filteredStops.length > 0 && (
        <FlatList
          data={filteredStops}
          keyExtractor={(item) => String(item.id)}
          style={{
            backgroundColor: "white",
            position: "absolute",
            top: 60,
            left: "3%",
            width: "94%",
            borderRadius: 5,
            maxHeight: 200,
          }}
          renderItem={({ item }) => renderItem(item)}
        />
      )}
    </View>
  );
}
