import { useTheme } from "@/hooks/useTheme";
import { StyleSheet, View, FlatList } from "react-native";
import { IconButton, Modal, Portal, Text } from "react-native-paper";
import { addStopBookmark, removeStopBookmark } from "@/services/bookmarkService";
import { Loading } from "@/components/Loading";
import { useAuth } from "@/hooks/useAuth";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useMemo } from "react";
import { useStops } from "@/hooks/useStops";
import { useBuses } from "@/hooks/useBuses";
import { Bus } from "@/types/bus";
import { BusCard } from "./BusCard";
import { Ionicons } from "@expo/vector-icons";

import Toast from "react-native-toast-message";

type Props = {
  open: boolean;
  stopId: string;
  onDismiss: () => void;
};

export function StopInfo({ open, stopId, onDismiss }: Props) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { stops, loading: loadingStops } = useStops();
  const { buses, loading: loadingBuses } = useBuses();
  const { bookmarks } = useBookmarks();

  const busesMap = useMemo(() => {
    return new Map(buses.map((bus) => [bus.id, bus]));
  }, [buses]);

  const completeStop = useMemo(() => {
    const stop = stops.find((stop) => stop.id === stopId);

    if (!stop) return null;

    const stopBuses = stop.routes.filter(({ id }) => busesMap.has(id)).map(({ id }) => busesMap.get(id) as Bus);

    return {
      ...stop,
      buses: stopBuses,
    };
  }, [stops, busesMap, stopId]);

  const favorite = useMemo(() => {
    const stopsIds = new Set(bookmarks.stops.map((s) => s.id));
    return stopsIds.has(stopId);
  }, [bookmarks.stops, stopId]);

  const handleFavorite = async () => {
    if (favorite) {
      await removeStopBookmark(user!.uid, stopId).then(() =>
        Toast.show({ type: "success", text1: "Removido dos favoritos!" }),
      );
      return;
    }

    await addStopBookmark(user!.uid, stopId).then(() =>
      Toast.show({ type: "success", text1: "Adicionado aos favoritos!" }),
    );
  };

  if (loadingStops || loadingBuses || !completeStop) {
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
          data={completeStop.buses}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <BusCard bus={item} />}
          ListHeaderComponent={() => (
            <View style={styles.header}>
              <View style={styles.headerTitle}>
                <Ionicons name="location-sharp" size={24} color="black" />
                <Text variant="titleMedium">{completeStop.name}</Text>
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
