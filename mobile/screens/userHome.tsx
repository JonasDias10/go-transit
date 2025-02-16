import { BusInfo } from "@/components/BusInfo";
import { BusMarker } from "@/components/BusMarker";
import { Loading } from "@/components/Loading";
import { StopInfo } from "@/components/StopInfo";
import { StopMarker } from "@/components/StopMarker";
import { ThemedView } from "@/components/ThemedView";
import { useBuses } from "@/hooks/useBuses";
import { useStops } from "@/hooks/useStops";
import { Bus } from "@/types/bus";
import { Stop } from "@/types/stop";
import { ONE_SECOND } from "@/utils/times";
import * as Location from "expo-location";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import MapView from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";
import { Text, TextInput } from "react-native-paper";

const mapsKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;

export default function UserHomeScreen() {
  const [location, setLocation] = useState<Location.LocationObject>();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { buses, loading: loadingBuses } = useBuses();
  const { stops, loading: loadingStops } = useStops();

  const filteredBuses = useMemo(() => {
    if (!buses) return [];

    return buses.filter((bus) => bus.onRoute);
  }, [buses]);

  const [stopInfo, setStopInfo] = useState({
    open: false,
    stop: {} as Stop | null,
  });

  const [busInfo, setBusInfo] = useState({
    open: false,
    bus: {} as Bus | null,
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

  const stopLocation = useMemo(() => {
    if (!stopInfo.stop) return null;
    if (!stopInfo.stop.latitude || !stopInfo.stop.longitude) return null;

    return {
      stopLat: stopInfo.stop.latitude,
      stopLon: stopInfo.stop.longitude,
    };
  }, [stopInfo.stop]);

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

  const onPresBusMarker = (bus: Bus) => {
    setBusInfo({ open: true, bus });
  };

  const onDismissBusInfo = () => {
    setBusInfo({ open: false, bus: null });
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
        {stops.map((stop, index) => (
          <StopMarker
            key={index}
            onPress={() => onPresStopMarker(stop)}
            coordinate={{
              latitude: stop?.latitude || 0,
              longitude: stop?.longitude || 0,
            }}
            title={stop.name}
          />
        ))}

        {filteredBuses.map((bus, index) => (
          <BusMarker
            key={index}
            title={bus.name}
            onPress={() => onPresBusMarker(bus)}
            coordinate={{
              latitude: bus?.position?.latitude || 0,
              longitude: bus?.position?.longitude || 0,
            }}
          />
        ))}

        {location.coords && stopLocation && (
          <MapViewDirections
            origin={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            destination={{
              latitude: stopLocation.stopLat || 0,
              longitude: stopLocation.stopLon || 0,
            }}
            apikey={String(mapsKey)}
            strokeWidth={4}
            strokeColor="blue"
            optimizeWaypoints={true}
            onError={(errorMessage) => {
              console.error("Erro ao calcular rota: ", errorMessage);
            }}
          />
        )}
      </MapView>

      <StopInfo open={stopInfo.open} stop={stopInfo.stop} onDismiss={onDismissStopInfo} />

      <BusInfo open={busInfo.open} bus={busInfo.bus} onDismiss={onDismissBusInfo} />

      <View style={{ position: "absolute", top: 100, left: 0, zIndex: 1, width: "100%", height: 50 }}>
        <TextInput
          label="Buscar Paradas"
          mode="outlined"
          style={{ width: "94%", marginHorizontal: "auto" }}
          right={<TextInput.Icon icon="magnify" />}
        />
      </View>
    </ThemedView>
  );
}
