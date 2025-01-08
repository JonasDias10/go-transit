import { Image, StyleSheet, View } from "react-native";
import { MapMarkerProps, MarkerAnimated } from "react-native-maps";

export function BusMarker(props: MapMarkerProps) {
  return (
    <MarkerAnimated {...props}>
      <View style={styles.markerContainer}>
        <Image source={require("../assets/images/bus.png")} style={styles.markerImage} />
      </View>
    </MarkerAnimated>
  );
}

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  markerImage: {
    width: 34,
    height: 34,
    resizeMode: "contain",
  },
});
