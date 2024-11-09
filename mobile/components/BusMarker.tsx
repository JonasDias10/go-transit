import { MapMarkerProps, MarkerAnimated } from "react-native-maps";
import { Image, StyleSheet, View } from "react-native";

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
