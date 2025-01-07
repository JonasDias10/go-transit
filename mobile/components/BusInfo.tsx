import { useTheme } from "@/hooks/useTheme";
import { StyleSheet, View, FlatList } from "react-native";
import { IconButton, Modal, Portal, Text } from "react-native-paper";
import { addBusBookmark, removeBusBookmark } from "@/services/bookmarkService";
import { Loading } from "@/components/Loading";
import { useAuth } from "@/hooks/useAuth";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useMemo } from "react";
import { useStops } from "@/hooks/useStops";
import { useBuses } from "@/hooks/useBuses";
import { Ionicons } from "@expo/vector-icons";

import Toast from "react-native-toast-message";
import { Stop } from "@/types/stop";
import { StopCard } from "./StopCard";

type Props = {
  open: boolean;
  busId: string;
  onDismiss: () => void;
};

export function BusInfo({ open, busId, onDismiss }: Props) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { stops, loading: loadingStops } = useStops();
  const { buses, loading: loadingBuses } = useBuses();
  const { bookmarks } = useBookmarks();

  const stopsMap = useMemo(() => {
    return new Map(stops.map((stop) => [stop.id, stop]));
  }, [stops]);

  const completeBus = useMemo(() => {
    const bus = buses.find((bus) => bus.id === busId);

    if (!bus) return null;

    const busStops = bus.routes.filter(({ id }) => stopsMap.has(id)).map(({ id }) => stopsMap.get(id) as Stop);

    return {
      ...bus,
      stops: busStops,
    };
  }, [buses, stopsMap, busId]);

  const favorite = useMemo(() => {
    const busesIds = new Set(bookmarks.buses.map((s) => s.id));
    return busesIds.has(busId);
  }, [bookmarks.stops, busId]);

  const handleFavorite = async () => {
    if (favorite) {
      await removeBusBookmark(user!.uid, busId).then(() =>
        Toast.show({ type: "success", text1: "Removido dos favoritos!" }),
      );
      return;
    }

    await addBusBookmark(user!.uid, busId).then(() =>
      Toast.show({ type: "success", text1: "Adicionado aos favoritos!" }),
    );
  };

  if (loadingStops || loadingBuses || !completeBus) {
    return (
      <Portal>
        <Modal visible={open} contentContainerStyle={styles.modalContainer} onDismiss={onDismiss}>
          <Loading />
        </Modal>
      </Portal>
    );
  }

  return (
    <Portal>
      <Modal visible={open} contentContainerStyle={styles.modalContainer} onDismiss={onDismiss}>
        <FlatList
          style={{
            ...styles.content,
            backgroundColor: theme.colors.background,
          }}
          data={completeBus.stops}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <StopCard stop={item} />}
          ListHeaderComponent={() => (
            <View style={styles.header}>
              <View style={styles.headerTitle}>
                <Ionicons name="bus" size={24} color="black" />
                <Text variant="titleMedium">{completeBus.name}</Text>
              </View>

              <View>
                <IconButton
                  iconColor={favorite ? "red" : "black"}
                  icon={favorite ? "heart" : "heart-outline"}
                  onPress={handleFavorite}
                />
              </View>
            </View>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        />
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    position: "absolute",
    bottom: 0,
    margin: 0,
    width: "100%",
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    elevation: 4,
    height: 300,
    paddingBottom: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    flexDirection: "row",
    gap: 5,
  },
});
