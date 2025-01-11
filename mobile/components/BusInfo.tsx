import { Loading } from "@/components/Loading";
import { useAuth } from "@/hooks/useAuth";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useRoutes } from "@/hooks/useRoutes";
import { useStops } from "@/hooks/useStops";
import { useTheme } from "@/hooks/useTheme";
import { addBusBookmark, removeBusBookmark } from "@/services/bookmarkService";
import { Bus } from "@/types/bus";
import { completedBus } from "@/utils/completeBus";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { IconButton, Modal, Portal, Text } from "react-native-paper";
import { StopCard } from "./StopCard";

import Toast from "react-native-toast-message";

type Props = {
  open: boolean;
  bus: Bus | null;
  onDismiss: () => void;
};

export function BusInfo({ open, bus, onDismiss }: Props) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { stops, loading: loadingStops } = useStops();
  const { routes, loading: loadingRoutes } = useRoutes();
  const { bookmarks, loading: loadingBookmarks } = useBookmarks();

  const stopsMap = useMemo(() => {
    return new Map(stops.map((stop) => [stop.id, stop]));
  }, [stops]);

  const routesMap = useMemo(() => {
    return new Map(routes.map((route) => [route.id, route]));
  }, [routes]);

  const completeBus = useMemo(() => {
    if (!bus) return null;

    return completedBus(bus, routesMap, stopsMap);
  }, [stopsMap, routesMap, bus]);

  const favorite = useMemo(() => {
    if (!completeBus) return false;

    const busesIds = new Set(bookmarks?.busBookmarks.map(({ busId }) => busId));
    return busesIds.has(completeBus.id);
  }, [bookmarks?.busBookmarks, completeBus]);

  const handleFavorite = async () => {
    if (!completeBus) return;

    if (favorite) {
      await removeBusBookmark(user!.uid, completeBus.id).then(() =>
        Toast.show({ type: "success", text1: "Removido dos favoritos!" }),
      );
      return;
    }

    await addBusBookmark(user!.uid, {
      busId: completeBus.id,
      name: completeBus.name,
    }).then(() => Toast.show({ type: "success", text1: "Adicionado aos favoritos!" }));
  };

  if (loadingStops || loadingRoutes || loadingBookmarks || !completeBus) {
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
