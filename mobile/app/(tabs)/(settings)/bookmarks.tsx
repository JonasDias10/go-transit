import { Loading } from "@/components/Loading";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/hooks/useAuth";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useBuses } from "@/hooks/useBuses";
import { removeBusBookmark, removeStopBookmark } from "@/services/bookmarkService";
import { useMemo } from "react";
import { View } from "react-native";
import { IconButton, List, Text } from "react-native-paper";

export default function BookmarksScreen() {
  const { bookmarks, loading: loadingBookmarks } = useBookmarks();

  const { user } = useAuth();

  const { buses, loading: loadingBuses } = useBuses();

  const busMap = useMemo(() => new Map(buses.map((bus) => [bus.id, bus])), [buses]);

  if (loadingBookmarks || loadingBuses) return <Loading />;

  const stopBookmarks = bookmarks?.stopBookmarks || [];
  const busBookmarks = bookmarks?.busBookmarks || [];

  return (
    <ThemedView>
      <List.Section>
        <List.Accordion title="Paradas" left={(props) => <List.Icon {...props} icon="directions" />}>
          {stopBookmarks.map(({ stopId, name }) => (
            <List.Item
              key={stopId}
              title={name}
              right={(props) => (
                <IconButton {...props} icon="delete" onPress={() => removeStopBookmark(user!.uid, stopId)} />
              )}
            />
          ))}
        </List.Accordion>

        <List.Accordion title="Ônibus" left={(props) => <List.Icon {...props} icon="bus" />}>
          {busBookmarks.map(({ busId, name }) => (
            <List.Item
              key={busId}
              title={name}
              description={
                <View>
                  <Text variant="bodySmall">Horários: {busMap.get(busId)?.schedule.join(" - ")}</Text>
                  <Text variant="bodySmall">
                    Status: {busMap.get(busId)?.onRoute ? "Está em rota." : "Está fora de rota."}
                  </Text>
                </View>
              }
              right={(props) => (
                <IconButton {...props} icon="delete" onPress={() => removeBusBookmark(user!.uid, busId)} />
              )}
            />
          ))}
        </List.Accordion>
      </List.Section>
    </ThemedView>
  );
}
