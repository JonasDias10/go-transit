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
