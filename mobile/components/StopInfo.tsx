import { Loading } from "@/components/Loading";
import { useAuth } from "@/hooks/useAuth";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useBuses } from "@/hooks/useBuses";
import { useRoutes } from "@/hooks/useRoutes";
import { useTheme } from "@/hooks/useTheme";
import { addStopBookmark, removeStopBookmark } from "@/services/bookmarkService";
import { Stop } from "@/types/stop";
import { completedStop } from "@/utils/completedStop";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { IconButton, Modal, Portal, Text } from "react-native-paper";
import { BusCard } from "./BusCard";

import Toast from "react-native-toast-message";

type Props = {
  open: boolean;
  stop: Stop | null;
  onDismiss: () => void;
};

export function StopInfo({ open, stop, onDismiss }: Props) {
  const { theme, isDarkTheme } = useTheme();
  const { user } = useAuth();

  const { buses, loading: loadingBuses } = useBuses();
  const { routes, loading: loadingRoutes } = useRoutes();

  const { bookmarks, loading: loadingBookmarks } = useBookmarks();

  const busesMap = useMemo(() => {
    return new Map(buses.map((bus) => [bus?.id, bus]));
  }, [buses]);

  const routesMap = useMemo(() => {
    return new Map(routes.map((route) => [route.id, route]));
  }, [routes]);

  const completeStop = useMemo(() => {
    if (!stop) return null;

    return completedStop(stop, routesMap, busesMap);
  }, [stop, busesMap, routesMap]);

  const favorite = useMemo(() => {
    if (!completeStop) return false;

    const stopsIds = new Set(bookmarks?.stopBookmarks?.map(({ stopId }) => stopId));

    return stopsIds.has(completeStop.id);
  }, [bookmarks?.stopBookmarks, completeStop]);

  const handleFavorite = async () => {
    if (!completeStop) return;

    if (favorite) {
      await removeStopBookmark(user!.uid, completeStop.id).then(() =>
        Toast.show({ type: "success", text1: "Removido dos favoritos!", position: "top" }),
      );
      return;
    }

    await addStopBookmark(user!.uid, {
      stopId: completeStop.id,
      name: completeStop.name,
    }).then(() => Toast.show({ type: "success", text1: "Adicionado aos favoritos!", position: "top" }));
  };

  if (loadingBuses || loadingRoutes || loadingBookmarks || !completeStop) {
    return (
      <Portal>
        <Modal visible={open} contentContainerStyle={styles.modalContainer} onDismiss={onDismiss}>
          <Loading />
        </Modal>
      </Portal>
    );
  }

  const iconColor = isDarkTheme ? "white" : "black";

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
                <Ionicons name="location-sharp" size={24} color={iconColor} />
                <Text variant="titleMedium">{completeStop.name}</Text>
              </View>

              <View>
                <IconButton
                  iconColor={favorite ? "red" : iconColor}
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
