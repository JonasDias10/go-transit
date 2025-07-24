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
import { ActivityIndicator, IconButton, MD2Colors, Modal, Portal, Text } from "react-native-paper";
import { BusCard } from "./BusCard";

import { useMutation } from "@tanstack/react-query";
import Toast from "react-native-toast-message";

type Props = {
  open: boolean;
  stop: Stop | null;
  onDismiss: () => void;
};

export function StopInfo({ open, stop, onDismiss }: Props) {
  const { theme, isDarkTheme } = useTheme();
  const { user } = useAuth();

  const { buses, loadingBuses } = useBuses();
  const { routes, loadingRoutes } = useRoutes();

  const { bookmarks, loadingBookmarks, refetchBookmarks } = useBookmarks();

  const addFavoriteMutation = useMutation({
    mutationFn: (stop: Stop) => addStopBookmark(user!.uid, { stopId: stop.id, name: stop.name }),
    onSuccess: () => {
      refetchBookmarks();
      Toast.show({ type: "success", text1: "Adicionado aos favoritos!", position: "top" });
    },
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: (stopId: string) => removeStopBookmark(user!.uid, stopId),
    onSuccess: () => {
      refetchBookmarks();
      Toast.show({ type: "success", text1: "Removido dos favoritos!", position: "top" });
    },
  });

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

    const stopsIds = new Set(bookmarks.stops.map(({ id }) => id));

    return stopsIds.has(completeStop.id);
  }, [bookmarks.stops, completeStop]);

  const handleFavorite = () => {
    if (!completeStop) return;

    if (favorite) {
      removeFavoriteMutation.mutate(completeStop.id);
      return;
    }

    addFavoriteMutation.mutate(completeStop);
  };

  const isProcessingFavorite = addFavoriteMutation.isPending || removeFavoriteMutation.isPending;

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

              <View style={styles.activityIndicatorContainer}>
                {isProcessingFavorite ? (
                  <ActivityIndicator animating={true} color={MD2Colors.red800} />
                ) : (
                  <IconButton
                    iconColor={favorite ? "red" : iconColor}
                    icon={favorite ? "heart" : "heart-outline"}
                    onPress={handleFavorite}
                  />
                )}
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
  activityIndicatorContainer: {
    width: 48,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
  },
});
