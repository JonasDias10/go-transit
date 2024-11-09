import { useTheme } from "@/hooks/useTheme";
import { StyleSheet, View } from "react-native";
import { IconButton, Modal, Portal, Text } from "react-native-paper";
import { addStopBookmark, removeStopBookmark } from "@/services/bookmarkService";
import { useAuth } from "@/hooks/useAuth";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useMemo } from "react";
import { useNotifications } from "@/hooks/useNotification";

type Props = {
  open: boolean;
  stop: { stopId: string; stopName: string };
  onDismiss: () => void;
};

export function StopInfo({ open, stop, onDismiss }: Props) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { bookmarks } = useBookmarks();
  const { enqueueNotification } = useNotifications();

  const favorite = useMemo(() => {
    if (!bookmarks?.stopBookmarks) return false;

    return bookmarks.stopBookmarks.some((s) => s.stopId === stop.stopId);
  }, [bookmarks?.stopBookmarks, stop]);

  const handleFavorite = async () => {
    if (!favorite) {
      await addStopBookmark(user!.uid, {
        stopId: stop.stopId,
        stopName: stop.stopName,
      }).then(() => enqueueNotification("Adicionado aos favoritos!"));
    } else {
      await removeStopBookmark(user!.uid, stop.stopId).then(() => enqueueNotification("Removido dos favoritos!"));
    }
  };

  return (
    <Portal>
      <Modal visible={open} contentContainerStyle={styles.modalContainer} onDismiss={onDismiss}>
        <View
          style={{
            ...styles.content,
            backgroundColor: theme.colors.background,
          }}
        >
          <View style={styles.header}>
            <View>
              <Text>{stop.stopName}</Text>
            </View>
            <View>
              <IconButton
                iconColor={favorite ? "red" : "black"}
                icon={favorite ? "heart" : "heart-outline"}
                onPress={handleFavorite}
              />
            </View>
          </View>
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
  content: {
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    elevation: 4,
    height: 300,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
