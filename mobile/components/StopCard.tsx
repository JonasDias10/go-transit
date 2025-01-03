import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";
import { Stop } from "@/types/stop";

type Props = {
  stop: Stop;
};

export function StopCard({ stop }: Props) {
  const { title } = stop;

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Ionicons name="location-sharp" size={36} color="black" />

        <Text style={styles.cardTitle}>{title}</Text>
      </View>

      {/* <View style={styles.cardBody}>
        {schedule.map((time, index) => (
          <Text key={index}>{time}</Text>
        ))}
      </View> */}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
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
