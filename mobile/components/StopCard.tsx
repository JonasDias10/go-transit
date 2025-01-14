import { useTheme } from "@/hooks/useTheme";
import { Stop } from "@/types/stop";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

type Props = {
  stop: Stop;
};

export function StopCard({ stop }: Props) {
  const { isDarkTheme } = useTheme();
  const { name } = stop;

  const iconColor = isDarkTheme ? "white" : "black";

  return (
    <View style={{ ...styles.card }}>
      <View style={styles.cardHeader}>
        <Ionicons name="location-sharp" size={36} color={iconColor} />

        <Text style={styles.cardTitle}>{name}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 10,
    borderColor: "#ccc",
    borderWidth: 1,
    padding: 8,
  },
  cardHeader: {
    flexDirection: "row",
  },
  markerImage: {
    width: 80,
    padding: 1,
  },
  cardTitle: {
    fontSize: 16,
  },
  cardBody: {
    padding: 2,
    fontSize: 14,
  },
});
