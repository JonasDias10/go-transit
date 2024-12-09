import { Loading } from "@/components/Loading";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/hooks/useAuth";
import { useBookmarks } from "@/hooks/useBookmarks";
import { removeBusBookmark, removeStopBookmark } from "@/services/bookmarkService";
import { IconButton, List } from "react-native-paper";

export default function BookmarksScreen() {
  const { bookmarks, loading: loadingBookmarks } = useBookmarks();
  const { user } = useAuth();

  if (loadingBookmarks) return <Loading />;

  const stopBookmarks = bookmarks.stops || [];
  const busBookmarks = bookmarks.buses || [];

  return (
    <ThemedView>
      <List.Section>
        <List.Accordion title="Rotas" left={(props) => <List.Icon {...props} icon="directions" />}>
          {stopBookmarks.map((stop) => (
            <List.Item
              key={stop.id}
              title={stop.title}
              right={(props) => (
                <IconButton {...props} icon="delete" onPress={() => removeStopBookmark(user!.uid, stop.id)} />
              )}
            />
          ))}
        </List.Accordion>

        <List.Accordion title="Ônibus" left={(props) => <List.Icon {...props} icon="bus" />}>
          {busBookmarks.map((bus) => (
            <List.Item
              key={bus.id}
              title={bus.name}
              right={(props) => (
                <IconButton {...props} icon="delete" onPress={() => removeBusBookmark(user!.uid, bus.id)} />
              )}
            />
          ))}
        </List.Accordion>
      </List.Section>
    </ThemedView>
  );
}
