import { MapMarkerProps, Marker } from "react-native-maps";
import { Image, StyleSheet, View } from "react-native";

export function StopMarker(props: MapMarkerProps) {
  return (
    <Marker {...props}>
      <View style={styles.markerContainer}>
        <Image source={require("../assets/images/bus-station.png")} style={styles.markerImage} />
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  markerImage: {
    width: 30,
    height: 30,
    padding: 5,
    resizeMode: "contain",
  },
});
