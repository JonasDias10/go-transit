import { Loading } from "@/components/Loading";
import { StopInfo } from "@/components/StopInfo";
import { StopMarker } from "@/components/StopMarker";
import { ThemedView } from "@/components/ThemedView";
import { useStops } from "@/hooks/useStops";
import { Stop } from "@/types/stop";
import { ONE_SECOND } from "@/utils/times";
import * as Location from "expo-location";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import MapView, { LongPressEvent } from "react-native-maps";
import { ProgressBar, Text } from "react-native-paper";

export default function AdminHomeScreen() {
  const [location, setLocation] = useState<Location.LocationObject>();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { stops, loading: loadingStops } = useStops();

  const [pressStart, setPressStart] = useState(false);

  const [stopInfo, setStopInfo] = useState({
    open: false,
    stop: {} as Stop | null,
  });

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        return setErrorMsg("Permissão para acessar a localização foi negada.");
      }

      let initialLocation = await Location.getCurrentPositionAsync({});

      setLocation(initialLocation);

      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 2, // in meters
          timeInterval: ONE_SECOND, // in milliseconds
        },
        (newLocation) => setLocation(newLocation),
      );

      return () => subscription.remove();
    })();
  }, []);

  if (errorMsg) {
    return (
      <ThemedView>
        <Text>{errorMsg}</Text>
      </ThemedView>
    );
  }

  if (!location || loadingStops) return <Loading />;

  const onPresStopMarker = (stop: Stop) => {
    setStopInfo({ open: true, stop });
  };

  const onDismissStopInfo = () => {
    setStopInfo({ open: false, stop: null });
  };

  const onMapPress = (event: LongPressEvent) => {
    setPressStart(true);

    const { coordinate } = event.nativeEvent;

    setTimeout(() => {
      setPressStart(false);

      router.navigate("/(tabs)/(admin)/");
      router.push({
        pathname: "/(tabs)/(admin)/stops",
        params: { lat: coordinate.latitude, lng: coordinate.longitude },
      });
    }, ONE_SECOND);
  };

  return (
    <ThemedView>
      <MapView
        style={{ flex: 1 }}
        provider="google"
        showsUserLocation
        followsUserLocation
        zoomControlEnabled
        initialRegion={{
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        onLongPress={onMapPress}
      >
        {stops.map((mark, index) => (
          <StopMarker
            key={index}
            onPress={() => onPresStopMarker(mark)}
            coordinate={{
              latitude: mark?.latitude || 0,
              longitude: mark?.longitude || 0,
            }}
            title={mark.name}
          />
        ))}
      </MapView>

      <StopInfo open={stopInfo.open} stop={stopInfo.stop} onDismiss={onDismissStopInfo} />

      {pressStart && (
        <ProgressBar indeterminate color="blue" style={{ position: "absolute", bottom: 10, left: 10, right: 10 }} />
      )}
    </ThemedView>
  );
}
