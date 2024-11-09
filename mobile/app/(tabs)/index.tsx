import { Text } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";
import { useEffect, useRef, useState } from "react";
import { Loading } from "@/components/Loading";
import { StopMarker } from "@/components/StopMarker";
import { BusMarker } from "@/components/BusMarker";
import MapView, { AnimatedRegion, Polyline } from "react-native-maps";
import { StopInfo } from "@/components/StopInfo";

import * as Location from "expo-location";

import { BUS_STOP_MARKS_IRECE } from "@/mock/marks.mock";

// import { useStops } from "@/hooks/useStops";

export default function HomeScreen() {
  const [location, setLocation] = useState<Location.LocationObject>();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // const { error, stops, loading } = useStops();

  const [stopInfo, setStopInfo] = useState({
    open: false,
    stopId: "",
    stopName: "",
  });

  const [busRoute, setBusRoute] = useState([
    {
      latitude: BUS_STOP_MARKS_IRECE[0].latitude,
      longitude: BUS_STOP_MARKS_IRECE[0].longitude,
    },
  ]);

  const [busIndex, setBusIndex] = useState(0);

  const busPosition = useRef(
    new AnimatedRegion({
      latitude: BUS_STOP_MARKS_IRECE[0].latitude,
      longitude: BUS_STOP_MARKS_IRECE[0].longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    }),
  ).current;

  useEffect(() => {
    const intervalId = setInterval(() => {
      const nextIndex = busIndex < BUS_STOP_MARKS_IRECE.length - 1 ? busIndex + 1 : 0;

      const nextCoord = {
        latitude: BUS_STOP_MARKS_IRECE[nextIndex].latitude,
        longitude: BUS_STOP_MARKS_IRECE[nextIndex].longitude,
      };

      busPosition
        .timing({
          latitude: nextCoord.latitude,
          longitude: nextCoord.longitude,
          duration: 2000,
          toValue: 0,
          useNativeDriver: false,
          latitudeDelta: 0,
          longitudeDelta: 0,
        })
        .start();

      const isLastIndex = busIndex === BUS_STOP_MARKS_IRECE.length - 1;

      if (isLastIndex) {
        setBusRoute([nextCoord]);
      } else {
        setBusRoute((prevRoute) => [...prevRoute, nextCoord]);
      }

      setBusIndex(nextIndex);
    }, 2000);

    return () => clearInterval(intervalId);
  }, [busIndex, busPosition]);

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

    console.log("Log to see if this is in infinite loop!");
  }, []);

  if (errorMsg) {
    return (
      <ThemedView>
        <Text>{errorMsg}</Text>
      </ThemedView>
    );
  }

  if (!location) return <Loading />;

  const onPresStopMarker = (stopId: string) => {
    setStopInfo({ open: true, stopId, stopName: stopId });
  };

  const onDismissStopInfo = () => {
    setStopInfo({ open: false, stopId: "", stopName: "" });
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
        {BUS_STOP_MARKS_IRECE.map((mark, index) => (
          <StopMarker
            onPress={() => onPresStopMarker(mark.title)}
            key={index}
            coordinate={{
              latitude: mark.latitude,
              longitude: mark.longitude,
            }}
            title={mark.title}
          />
        ))}

        <BusMarker
          title={BUS_STOP_MARKS_IRECE[busIndex].title}
          coordinate={{
            latitude: busPosition.latitude,
            longitude: busPosition.longitude,
          }}
        />

        <Polyline coordinates={busRoute} strokeColor="#FF0000" strokeWidth={3} />
      </MapView>

      <StopInfo open={stopInfo.open} stop={stopInfo} onDismiss={onDismissStopInfo} />
    </ThemedView>
  );
}
