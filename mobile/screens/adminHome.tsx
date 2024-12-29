import { useEffect, useState } from "react";
import { ProgressBar, Text } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";
import { Loading } from "@/components/Loading";
import { router } from "expo-router";
import { StopMarker } from "@/components/StopMarker";
import { StopInfo } from "@/components/StopInfo";
import MapView, { LongPressEvent } from "react-native-maps";

import * as Location from "expo-location";

import { useStops } from "@/hooks/useStops";
import { StopBookmark } from "@/types/bookmark";
import { set } from "react-hook-form";

export default function AdminHomeScreen() {
  const [location, setLocation] = useState<Location.LocationObject>();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { stops, loading: loadingStops } = useStops();

  const [pressStart, setPressStart] = useState(false);

  const [stopInfo, setStopInfo] = useState({
    open: false,
    stopId: "",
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
          timeInterval: 1000, // in milliseconds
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

  const onPresStopMarker = (stop: StopBookmark) => {
    setStopInfo({ open: true, stopId: stop.stopId });
  };

  const onDismissStopInfo = () => {
    setStopInfo({ open: false, stopId: "" });
  };

  const onMapPress = (event: LongPressEvent) => {
    setPressStart(true);

    const { coordinate } = event.nativeEvent;

    setTimeout(() => {
      setPressStart(false);

      router.push({
        pathname: "/(tabs)/stops",
        params: { lat: coordinate.latitude, lng: coordinate.longitude },
      });
    }, 1000);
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
            onPress={() => onPresStopMarker({ stopId: mark.id })}
            coordinate={{
              latitude: mark.latitude,
              longitude: mark.longitude,
            }}
            title={mark.title}
          />
        ))}
      </MapView>

      <StopInfo open={stopInfo.open} stopId={stopInfo.stopId} onDismiss={onDismissStopInfo} />

      {pressStart && (
        <ProgressBar indeterminate color="blue" style={{ position: "absolute", bottom: 10, left: 10, right: 10 }} />
      )}
    </ThemedView>
  );
}
