import { useEffect, useMemo, useState } from "react";
import { Text } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";
import { Loading } from "@/components/Loading";
import { StopMarker } from "@/components/StopMarker";
import { BusMarker } from "@/components/BusMarker";
import { StopInfo } from "@/components/StopInfo";
import { useStops } from "@/hooks/useStops";
import { useBuses } from "@/hooks/useBuses";
import { BusInfo } from "@/components/BusInfo";
import { Stop } from "@/types/stop";
import * as Location from "expo-location";
import MapView from "react-native-maps";

import { fakeBusStartRoute } from "@/utils/fakeBus";

export default function UserHomeScreen() {
  const [location, setLocation] = useState<Location.LocationObject>();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { buses, loading: loadingBuses } = useBuses();
  const { stops, loading: loadingStops } = useStops();

  const filteredBuses = useMemo(() => {
    return buses.filter((bus) => bus.onRoute);
  }, [buses]);

  const [stopInfo, setStopInfo] = useState({
    open: false,
    stop: {} as Stop | null,
  });

  const [busInfo, setBusInfo] = useState({
    open: false,
    busId: "",
  });

  useEffect(() => {
    fakeBusStartRoute("iCIybEHYs0kkJcpy5SF5", false);
  }, []);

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

  if (!location || loadingStops || loadingBuses) return <Loading />;

  const onPresStopMarker = (stop: Stop) => {
    setStopInfo({ open: true, stop });
  };

  const onDismissStopInfo = () => {
    setStopInfo({ open: false, stop: null });
  };

  const onPresBusMarker = (busId: string) => {
    setBusInfo({ open: true, busId });
  };

  const onDismissBusInfo = () => {
    setBusInfo({ open: false, busId: "" });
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

        {filteredBuses.map(({ id, name, position }, index) => (
          <BusMarker
            key={index}
            title={name}
            onPress={() => onPresBusMarker(id)}
            coordinate={{
              latitude: position?.latitude || 0,
              longitude: position?.longitude || 0,
            }}
          />
        ))}
      </MapView>

      <StopInfo open={stopInfo.open} stop={stopInfo.stop} onDismiss={onDismissStopInfo} />

      <BusInfo open={busInfo.open} busId={busInfo.busId} onDismiss={onDismissBusInfo} />
    </ThemedView>
  );
}
