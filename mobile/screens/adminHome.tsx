import { LeafletMap } from "@/components/LeafletMap";
import { Loading } from "@/components/Loading";
import { StopInfo } from "@/components/StopInfo";
import { ThemedView } from "@/components/ThemedView";
import { useStops } from "@/hooks/useStops";
import { LatLng } from "@/types/latLng";
import { Stop } from "@/types/stop";
import { ONE_SECOND } from "@/utils/times";
import * as Location from "expo-location";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ProgressBar, Text } from "react-native-paper";

export default function AdminHomeScreen() {
  const [location, setLocation] = useState<Location.LocationObject>();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pressStart, setPressStart] = useState(false);
  const [stopInfo, setStopInfo] = useState({
    open: false,
    stop: {} as Stop | null,
  });

  const { stops, loading: loadingStops } = useStops();

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        return setErrorMsg("Permissão para acessar a localização foi negada.");
      }

      let initialLocation = await Location.getCurrentPositionAsync();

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

  const onPresStopMarker = (stopId: string) => {
    const stop = stops.find((stop) => String(stop.id) === stopId);

    if (stop) {
      setStopInfo({ open: true, stop });
    }
  };

  const onDismissStopInfo = () => {
    setStopInfo({ open: false, stop: null });
  };

  const onMapPress = ({ latitude, longitude }: LatLng) => {
    setPressStart(true);

    setTimeout(() => {
      setPressStart(false);

      router.navigate("/(tabs)/(admin)/");
      router.push({
        pathname: "/(tabs)/(admin)/stops",
        params: { lat: latitude, lng: longitude },
      });
    }, ONE_SECOND);
  };

  return (
    <ThemedView>
      <LeafletMap
        tileLayerUrl="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png"
        userLocation={{
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          title: "Minha Localização",
          icon: "https://cdn0.iconfinder.com/data/icons/map-location-solid-style/91/Map_-_Location_Solid_Style_28-1024.png",
          type: "user",
        }}
        stops={stops.map((stop) => ({
          id: String(stop.id),
          latitude: stop.latitude,
          longitude: stop.longitude,
          title: stop.name,
          type: "stop",
          icon: "https://cdn2.iconfinder.com/data/icons/transportation-133/100/Bus-stop-02-1024.png",
        }))}
        onLongPress={onMapPress}
        onMarkerClick={(marker) => {
          if (marker.type === "stop") {
            onPresStopMarker(String(marker.id));
          }
        }}
      />

      <StopInfo open={stopInfo.open} stop={stopInfo.stop} onDismiss={onDismissStopInfo} />

      {pressStart && (
        <ProgressBar indeterminate color="blue" style={{ position: "absolute", bottom: 10, left: 10, right: 10 }} />
      )}
    </ThemedView>
  );
}
