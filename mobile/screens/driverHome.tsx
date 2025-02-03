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
import { Bus } from "@/types/bus";
import { Route } from "@/types/route";
import { Stop } from "@/types/stop";
import * as Location from "expo-location";
import { useEffect, useMemo, useState } from "react";
import MapView from "react-native-maps";
import { Text } from "react-native-paper";
import Toast from "react-native-toast-message";

export default function DriverHomeScreen() {
  const [location, setLocation] = useState<Location.LocationObject>();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
  }, [location, isRouteStarted]);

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

      <RouteInfo isRouteStarted={isRouteStarted} handleFabAction={handleFabAction} selectedData={selectedData} />
    </ThemedView>
  );
}
