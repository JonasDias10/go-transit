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
import { ActivityIndicator, IconButton, MD2Colors, Modal, Portal, Text } from "react-native-paper";
import { StopCard } from "./StopCard";

import { useMutation } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { RatingBus } from "./RatingBus";

type Props = {
  open: boolean;
  bus: Bus | null;
  onDismiss: VoidFunction;
};

export function BusInfo({ open, bus, onDismiss }: Props) {
  const { theme, isDarkTheme } = useTheme();
  const { user } = useAuth();

  const { stops, loadingStops } = useStops();
  const { routes, loadingRoutes } = useRoutes();

  const { bookmarks, loadingBookmarks, refetchBookmarks } = useBookmarks();

  const addFavoriteMutation = useMutation({
    mutationFn: (busId: string) =>
      addBusBookmark(user!.uid, {
        busId,
        name: bus?.name || "",
      }),
    onSuccess: () => {
      Toast.show({ type: "success", text1: "Adicionado aos favoritos!", position: "top" });
      refetchBookmarks();
    },
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: (busId: string) => removeBusBookmark(user!.uid, busId),
    onSuccess: () => {
      Toast.show({ type: "success", text1: "Removido dos favoritos!", position: "top" });
      refetchBookmarks();
    },
  });

  const isProcessingFavorite = addFavoriteMutation.isPending || removeFavoriteMutation.isPending;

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

    const busesIds = new Set(bookmarks.buses.map(({ id }) => id));
    return busesIds.has(completeBus.id);
  }, [bookmarks.buses, completeBus]);

  const handleFavorite = () => {
    if (!completeBus) return;

    if (favorite) {
      removeFavoriteMutation.mutate(completeBus.id);
      return;
    }

    addFavoriteMutation.mutate(completeBus.id);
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

  const iconColor = isDarkTheme ? "white" : "black";

  return (
    <Portal>
      <Modal visible={open} contentContainerStyle={styles.modalContainer} onDismiss={onDismiss}>
        <View style={{ ...styles.container, backgroundColor: theme.colors.surface }}>
          <View style={styles.header}>
            <View style={styles.headerTitle}>
              <Ionicons name="bus" size={24} color={iconColor} />
              <Text variant="titleMedium">{completeBus.name}</Text>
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

          <FlatList
            contentContainerStyle={{ ...styles.content }}
            data={completeBus.stops}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <StopCard
                stop={item}
                isNextStop={item.id === completeBus.nextStopId}
                etaToNextStopInSeconds={completeBus.etaToNextStopInSeconds}
              />
            )}
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          />

          <RatingBus busId={completeBus.id} />
        </View>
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
  container: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    elevation: 4,
    height: 340,
  },
  content: {
    height: 220,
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
