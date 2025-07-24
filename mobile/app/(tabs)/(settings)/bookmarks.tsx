import { Loading } from "@/components/Loading";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/hooks/useAuth";
import { useBookmarks } from "@/hooks/useBookmarks";
import { removeBusBookmark, removeStopBookmark } from "@/services/bookmarkService";
import { useMutation } from "@tanstack/react-query";
import { StyleSheet, View } from "react-native";
import { ActivityIndicator, IconButton, List, MD2Colors, Text } from "react-native-paper";

export default function BookmarksScreen() {
  const { bookmarks, loadingBookmarks, refetchBookmarks } = useBookmarks();
  const { user } = useAuth();

  const removeBusMutation = useMutation({
    mutationFn: (busId: string) => removeBusBookmark(user!.uid, busId),
    onSuccess: refetchBookmarks,
  });

  const removeStopMutation = useMutation({
    mutationFn: (stopId: string) => removeStopBookmark(user!.uid, stopId),
    onSuccess: refetchBookmarks,
  });

  const { buses, stops } = bookmarks;

  if (loadingBookmarks) return <Loading />;

  return (
    <ThemedView>
      <List.Section>
        <List.Accordion title="Paradas" left={(props) => <List.Icon {...props} icon="directions" />}>
          {stops.map(({ id, name }) => {
            const isRemoving = removeStopMutation.isPending && removeStopMutation.variables === id;
            return (
              <List.Item
                key={id}
                title={name}
                right={(props) => (
                  <View style={styles.activityIndicatorContainer}>
                    {isRemoving ? (
                      <ActivityIndicator animating={true} color={MD2Colors.red800} />
                    ) : (
                      <IconButton
                        {...props}
                        icon="delete"
                        onPress={() => removeStopMutation.mutate(id)}
                        disabled={isRemoving}
                      />
                    )}
                  </View>
                )}
              />
            );
          })}
        </List.Accordion>

        <List.Accordion title="Ônibus" left={(props) => <List.Icon {...props} icon="bus" />}>
          {buses.map(({ id, name, onRoute, schedule }) => {
            const isRemoving = removeBusMutation.isPending && removeBusMutation.variables === id;
            return (
              <List.Item
                key={id}
                title={name}
                description={
                  <View>
                    <Text variant="bodySmall">Horários: {schedule.join(" - ")}</Text>
                    <Text variant="bodySmall">Status: {onRoute ? "Está em rota." : "Está fora de rota."}</Text>
                  </View>
                }
                right={(props) => (
                  <View style={styles.activityIndicatorContainer}>
                    {isRemoving ? (
                      <ActivityIndicator animating={true} color={MD2Colors.red800} />
                    ) : (
                      <IconButton
                        {...props}
                        icon="delete"
                        onPress={() => removeBusMutation.mutate(id)}
                        disabled={isRemoving}
                      />
                    )}
                  </View>
                )}
              />
            );
          })}
        </List.Accordion>
      </List.Section>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  activityIndicatorContainer: {
    width: 48,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
  },
});
