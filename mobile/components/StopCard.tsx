import { useTheme } from "@/hooks/useTheme";
import { Stop } from "@/types/stop";
import { formatSeconds } from "@/utils/format-seconds";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

type Props = {
  stop: Stop;
  isNextStop?: boolean;
  etaToNextStopInSeconds?: number;
};

export function StopCard({ stop, isNextStop = false, etaToNextStopInSeconds = 0 }: Props) {
  const { isDarkTheme } = useTheme();
  const { name } = stop;

  const iconColor = isDarkTheme ? "white" : "black";

  return (
    <View style={{ ...styles.card, borderColor: isNextStop ? "#4F3" : "#CCC" }}>
      <View style={styles.cardHeader}>
        <Ionicons name="location-sharp" size={36} color={iconColor} />

        <View style={styles.cardBody}>
          <Text style={styles.cardTitle}>{name}</Text>

          {isNextStop && <Text>Chegada: {formatSeconds(etaToNextStopInSeconds)}</Text>}
        </View>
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
    flex: 1,
    justifyContent: "center",
    alignItems: "flex-start",
    flexDirection: "column",
  },
});
