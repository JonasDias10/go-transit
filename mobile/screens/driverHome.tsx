import { CustomDialog } from "@/components/CustomDialog";
import { Loading } from "@/components/Loading";
import { RouteInfo } from "@/components/RouteInfo";
import { StartRouteForm } from "@/components/StartRouteForm";
import { StopInfo } from "@/components/StopInfo";
import { StopMarker } from "@/components/StopMarker";
import { ThemedView } from "@/components/ThemedView";
import { useBuses } from "@/hooks/useBuses";
import { useModalManager } from "@/hooks/useModalManager";
import { useRoutes } from "@/hooks/useRoutes";
import { useStops } from "@/hooks/useStops";
import { moveBus, stopBus } from "@/services/busService";
import { multiGet, removeAsyncStorage, setAsyncStorage } from "@/services/localStorageService";
import { Bus } from "@/types/bus";
import { Route } from "@/types/route";
import { Stop } from "@/types/stop";
import { getDistanceFromLatLonInMeters, PROXIMITY_THRESHOLD_METERS } from "@/utils/locationUtils";
import { THREE_SECONDS } from "@/utils/times";
import * as Location from "expo-location";
import { useCallback, useEffect, useMemo, useState } from "react";
import MapView from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";
import { Text } from "react-native-paper";
import Toast from "react-native-toast-message";

const mapsKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;

export default function DriverHomeScreen() {
  const [location, setLocation] = useState<Location.LocationObject>();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [visitedStops, setVisitedStops] = useState<Set<string>>(new Set());
  const [nextStop, setNextStop] = useState<Stop | null>(null);
  const [isLoadingStopRoute, setIsLoadingStopRoute] = useState(false);

  const {
    closeModal: closeModalStartRoute,
    isModalOpen: isStartRouteModalOpen,
    openModal: openModalStartRoute,
  } = useModalManager<any>();

  const {
    closeModal: closeStopRouteModal,
    isModalOpen: isStopRouteModalOpen,
    openModal: openStopRouteModal,
  } = useModalManager<any>();

  const [selectedData, setSelectedData] = useState({
    route: null as Route | null,
    bus: null as Bus | null,
  });

  const { routes, loading: loadingRoutes } = useRoutes();
  const { buses, loading: loadingBuses } = useBuses();
  const { stops, loading: loadingStops } = useStops();

  const [stopInfo, setStopInfo] = useState({
    open: false,
    stop: {} as Stop | null,
  });

  const isRouteStarted = useMemo(() => {
    return selectedData.route !== null && selectedData.bus !== null;
  }, [selectedData]);

  const checkNextStop = useCallback(
    (routeStops: Stop[]) => {
      if (routeStops.length) {
        const sortedStops = [...routeStops].sort((a, b) => a.orderInRoute - b.orderInRoute);
        const upcomingStop = sortedStops.find((stop) => !visitedStops.has(stop.id));

        const stopCompleted = stops.find((stop) => stop.id === upcomingStop?.id);

        setNextStop(stopCompleted || null);
      }
    },
    [stops, visitedStops],
  );

  const checkIfStopIsVisited = useCallback(
    async (routeStops: Stop[]) => {
      const proximityThreshold = PROXIMITY_THRESHOLD_METERS;

      routeStops.forEach((stop) => {
        const stopLatitude = stops.find((s) => s.id === stop.id)?.latitude || 0;
        const stopLongitude = stops.find((s) => s.id === stop.id)?.longitude || 0;

        const distance = getDistanceFromLatLonInMeters(
          {
            latitude: location?.coords.latitude || 0,
            longitude: location?.coords.longitude || 0,
          },
          {
            latitude: stopLatitude,
            longitude: stopLongitude,
          },
        );

        if (distance <= proximityThreshold && !visitedStops.has(stop.id)) {
          setVisitedStops((prev) => new Set(prev).add(stop.id));

          setAsyncStorage("visitedStops", JSON.stringify(Array.from(visitedStops))).catch(console.error);
        }
      });
    },
    [location, stops, visitedStops],
  );

  useEffect(() => {
    if (location && isRouteStarted && selectedData.route) {
      const routeStops = selectedData.route?.stops || [];

      checkIfStopIsVisited(routeStops);

      checkNextStop(routeStops);
    }
  }, [checkIfStopIsVisited, checkNextStop, isRouteStarted, location, selectedData.route]);

  useEffect(() => {
    const visitedStopsSize = visitedStops.size;
    const routeStopsSize = selectedData.route?.stops.length || 0;

    if (visitedStopsSize === routeStopsSize && isRouteStarted) {
      Toast.show({
        type: "success",
        text1: "Todas as paradas foram visitadas!",
        text2: "Se deseja finalizar a rota, clique em 'Finalizar Rota'",
        position: "top",
      });
    }
  }, [visitedStops, selectedData, isRouteStarted]);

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
          distanceInterval: 10, // in meters
          timeInterval: THREE_SECONDS, // in milliseconds
        },
        (newLocation) => setLocation(newLocation),
      );

      return () => subscription.remove();
    })();
  }, []);

  useEffect(() => {
    if (location && isRouteStarted) {
      const onBusMove = () => {
        const busId = String(selectedData?.bus?.id);

        try {
          moveBus(busId, {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });
        } catch (error) {
          console.error(error);
        }
      };

      onBusMove();
    }
  }, [location, isRouteStarted, selectedData?.bus?.id]);

  useEffect(() => {
    const fetchSelectedData = () => {
      multiGet(["selectedData", "visitedStops"])
        .then((values) => {
          const selectedData = values[0][1];
          const visitedStops = values[1][1];

          if (selectedData) {
            setSelectedData(JSON.parse(selectedData));
          }

          if (visitedStops) {
            setVisitedStops(new Set(JSON.parse(visitedStops)));
          }
        })
        .catch(console.error);
    };

    fetchSelectedData();
  }, []);

  if (errorMsg) {
    return (
      <ThemedView>
        <Text>{errorMsg}</Text>
      </ThemedView>
    );
  }

  if (!location || loadingStops || loadingBuses || loadingRoutes) return <Loading />;

  const handleStopRoute = async () => {
    try {
      setIsLoadingStopRoute(true);

      await removeAsyncStorage("selectedData");
      await removeAsyncStorage("visitedStops");

      const busId = String(selectedData?.bus?.id);
      await stopBus(busId);
      closeStopRouteModal();
      setSelectedData({ route: null, bus: null });

      Toast.show({
        type: "success",
        text1: "Rota Finalizada",
        position: "top",
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Erro ao Finalizar a Rota",
        position: "top",
      });

      console.error(error);
    } finally {
      setIsLoadingStopRoute(false);
    }
  };

  const onPresStopMarker = (stop: Stop) => {
    setStopInfo({ open: true, stop });
  };

  const onDismissStopInfo = () => {
    setStopInfo({ open: false, stop: null });
  };

  const handleStartRoute = (route: Route, bus: Bus) => {
    setSelectedData({ route, bus });
    closeModalStartRoute();

    try {
      setAsyncStorage("selectedData", JSON.stringify({ route, bus }));
    } catch (error) {
      console.error(error);
    }
  };

  const handleFabAction = () => {
    const action = isRouteStarted ? openStopRouteModal : openModalStartRoute;
    action();
  };

  return (
    <ThemedView>
      <MapView
        style={{ flex: 1 }}
        provider="google"
        showsUserLocation
        showsTraffic
        showsBuildings
        followsUserLocation
        zoomControlEnabled={false}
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

        {isRouteStarted && location && nextStop && (
          <MapViewDirections
            origin={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            destination={{
              latitude: nextStop.latitude,
              longitude: nextStop.longitude,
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

      <CustomDialog
        visible={isStartRouteModalOpen}
        title="Iniciar Rota"
        onDismiss={closeModalStartRoute}
        content={<StartRouteForm routes={routes} buses={buses} onStartRoute={handleStartRoute} />}
      />

      <CustomDialog
        visible={isStopRouteModalOpen}
        title="Finalizar Rota"
        onDismiss={closeStopRouteModal}
        content={<Text>Tem certeza que deseja finalizar a rota?</Text>}
        actions={[
          {
            label: "Cancelar",
            mode: "outlined",
            onPress: closeStopRouteModal,
          },
          {
            label: "Confirmar",
            mode: "contained",
            onPress: handleStopRoute,
          },
        ]}
      />

      <RouteInfo
        isRouteStarted={isRouteStarted}
        handleFabAction={handleFabAction}
        selectedData={selectedData}
        isLoading={isLoadingStopRoute}
      />
    </ThemedView>
  );
}
