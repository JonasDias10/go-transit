import { BusInfo } from "@/components/BusInfo";
import { LeafletMap } from "@/components/LeafletMap";
import { Loading } from "@/components/Loading";
import { SearchStops } from "@/components/SearchStops";
import { StopInfo } from "@/components/StopInfo";
import { ThemedView } from "@/components/ThemedView";
import { useBuses } from "@/hooks/useBuses";
import { useStops } from "@/hooks/useStops";
import { fetchOSRMRoute } from "@/services/osrmService";
import { Bus } from "@/types/bus";
import { LatLng } from "@/types/latLng";
import { Stop } from "@/types/stop";
import { ONE_SECOND } from "@/utils/times";
import * as Location from "expo-location";
import { useEffect, useMemo, useState } from "react";
import { Text } from "react-native-paper";

export default function UserHomeScreen() {
  const [location, setLocation] = useState<Location.LocationObject>();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { buses, loading: loadingBuses } = useBuses();
  const { stops, loading: loadingStops } = useStops();
  const [selectedStop, setSelectedStop] = useState<Stop | null>(null);
  const [route, setRoute] = useState<LatLng[]>([]);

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

      let initialLocation = await Location.getLastKnownPositionAsync();

      setLocation(initialLocation as Location.LocationObject);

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

  useEffect(() => {
    const fetchRoute = async () => {
      if (!location?.coords || !selectedStop) {
        return setRoute([]);
      }

      const route = await fetchOSRMRoute({
        begin: {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        },
        end: {
          latitude: selectedStop.latitude,
          longitude: selectedStop.longitude,
        },
      });

      setRoute(route);
    };

    fetchRoute();
  }, [location, selectedStop]);

  if (errorMsg) {
    return (
      <ThemedView>
        <Text>{errorMsg}</Text>
      </ThemedView>
    );
  }

  if (!location || loadingStops || loadingBuses) return <Loading />;

  const onPresStopMarker = (stopId: string) => {
    const stop = stops.find((stop) => String(stop.id) === stopId);

    if (stop) {
      setStopInfo({ open: true, stop });
    }
  };

  const onDismissStopInfo = () => {
    setStopInfo({ open: false, stop: null });
  };

  const onPresBusMarker = (busId: string) => {
    const bus = buses.find((bus) => String(bus.id) === busId);

    if (bus) {
      setBusInfo({ open: true, bus });
    }
  };

  const onDismissBusInfo = () => {
    setBusInfo({ open: false, bus: null });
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
        buses={filteredBuses.map((bus) => ({
          id: String(bus.id),
          latitude: bus.position.latitude,
          longitude: bus.position.longitude,
          title: bus.name,
          type: "bus",
          icon: "https://cdn0.iconfinder.com/data/icons/font-awesome-solid-vol-1/512/bus-alt-1024.png",
        }))}
        polylines={[
          {
            coordinates: route,
            weight: 2,
            color: "red",
          },
        ]}
        onMarkerClick={(marker) => {
          if (marker.type === "stop") {
            onPresStopMarker(String(marker.id));
          } else if (marker.type === "bus") {
            onPresBusMarker(String(marker.id));
          }
        }}
      />

      <StopInfo open={stopInfo.open} stop={stopInfo.stop} onDismiss={onDismissStopInfo} />

      <BusInfo open={busInfo.open} bus={busInfo.bus} onDismiss={onDismissBusInfo} />

      <SearchStops stops={stops} setSelectedStop={setSelectedStop} />
    </ThemedView>
  );
}
