import { Loading } from "@/components/Loading";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/hooks/useAuth";
import { useBookmarks } from "@/hooks/useBookmarks";
import { removeBusBookmark, removeStopBookmark } from "@/services/bookmarkService";
import { IconButton, List } from "react-native-paper";

export default function BookmarksScreen() {
  const { bookmarks, loading } = useBookmarks();
  const { user } = useAuth();

  if (loading) return <Loading />;

  const stopBookmarks = bookmarks?.stopBookmarks || [];
  const busBookmarks = bookmarks?.busBookmarks || [];

  return (
    <ThemedView>
      <List.Section>
        <List.Accordion title="Rotas" left={(props) => <List.Icon {...props} icon="directions" />}>
          {stopBookmarks.map((stop) => (
            <List.Item
              key={stop.stopId}
              title={stop.stopName}
              right={(props) => (
                <IconButton {...props} icon="delete" onPress={() => removeStopBookmark(user!.uid, stop.stopId)} />
              )}
            />
          ))}
        </List.Accordion>

        <List.Accordion title="Ônibus" left={(props) => <List.Icon {...props} icon="bus" />}>
          {busBookmarks.map((bus) => (
            <List.Item
              key={bus.busId}
              title={bus.busName}
              right={(props) => (
                <IconButton {...props} icon="delete" onPress={() => removeBusBookmark(user!.uid, bus.busId)} />
              )}
            />
          ))}
        </List.Accordion>
      </List.Section>
    </ThemedView>
  );
}
