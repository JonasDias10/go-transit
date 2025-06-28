import { CustomDialog } from "@/components/CustomDialog";
import { LeafletMap } from "@/components/LeafletMap";
import { Loading } from "@/components/Loading";
import { RouteInfo } from "@/components/RouteInfo";
import { StartRouteForm } from "@/components/StartRouteForm";
import { StopInfo } from "@/components/StopInfo";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/hooks/useAuth";
import { useBuses } from "@/hooks/useBuses";
import { useRoutes } from "@/hooks/useRoutes";
import { useStartDriving } from "@/hooks/useStartDriving";
import { useStops } from "@/hooks/useStops";
import { useUserLocation } from "@/hooks/useUserLocation";
import { moveBus } from "@/services/busService";
import { setAsyncStorage } from "@/services/localStorageService";
import { completedTour } from "@/services/userService";
import { Stop } from "@/types/stop";
import { STOP_LOCATION_ICON, USER_LOCATION_ICON } from "@/utils/iconsMap";
import { getDistanceFromLatLonInMeters, PROXIMITY_THRESHOLD_METERS } from "@/utils/locationUtils";
import { TEN_SECONDS_MS, THREE_SECONDS_MS } from "@/utils/times";
import * as Location from "expo-location";
import { useCallback, useEffect, useRef, useState } from "react";
import { Text } from "react-native-paper";
import Toast from "react-native-toast-message";
import { TourGuideZoneByPosition, useTourGuideController } from "rn-tourguide";

export default function DriverHomeScreen() {
  const nextStop = useRef<Stop | null>(null);

  const { tourGuide, user, handleUpdateTourGuide } = useAuth();

  const { start, eventEmitter, canStart } = useTourGuideController();

  const {
    closeModalStartRoute,
    closeStopRouteModal,
    handleFabAction,
    handleStartRoute,
    isRouteStarted,
    isStartRouteModalOpen,
    isStopRouteModalOpen,
    selectedData,
    setVisitedStops,
    visitedStops,
    clearRoute,
    handleFetchRoute,
    handleStopRoute,
    isLoadingStopRoute,
    route,
  } = useStartDriving();

  const { errorMsg, location } = useUserLocation({
    accuracy: Location.Accuracy.High,
    distanceIntervalInMeters: 20,
    enableHighAccuracy: false,
    timeInterval: TEN_SECONDS_MS,
  });

  const { routes, loading: loadingRoutes } = useRoutes();
  const { buses, loading: loadingBuses } = useBuses();
  const { stops, loading: loadingStops } = useStops();

  const [stopInfo, setStopInfo] = useState({
    open: false,
    stop: {} as Stop | null,
  });

  const handleRouteCompletion = useCallback(() => {
    clearRoute();

    Toast.show({
      type: "success",
      text1: "Todas as paradas foram visitadas!",
      text2: "Para finalizar a rota, clique no botão 'Finalizar Rota'",
      position: "top",
    });
  }, [clearRoute]);

  const updateBusPosition = useCallback(() => {
    if (!selectedData?.bus?.id || !location?.coords) return;

    const busId = String(selectedData.bus.id);

    moveBus({
      busId,
      currentPosition: {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      },
      nextStopId: nextStop.current ? String(nextStop.current.id) : null,
      etaToNextStopInSeconds: nextStop.current ? route.durationInSeconds : 0,
    }).catch((error) => console.error(error));
  }, [selectedData.bus?.id, location?.coords, route.durationInSeconds]);

  const checkNextStop = useCallback(
    (routeStops: Stop[]) => {
      if (routeStops.length) {
        const sortedStops = [...routeStops].sort((a, b) => a.orderInRoute - b.orderInRoute);
        const upcomingStop = sortedStops.find((stop) => !visitedStops.has(stop.id));

        const stopCompleted = stops.find((stop) => stop.id === upcomingStop?.id);

        nextStop.current = stopCompleted ?? null;
      }
    },
    [stops, visitedStops],
  );

  const checkIfStopIsVisited = useCallback(
    async (routeStops: Stop[]) => {
      const proximityThreshold = PROXIMITY_THRESHOLD_METERS;

      routeStops.forEach((stop) => {
        const findStop = stops.find((s) => s.id === stop.id);

        const stopLatitude = findStop?.latitude || 0;
        const stopLongitude = findStop?.longitude || 0;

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
        }
      });

      setAsyncStorage("visitedStops", JSON.stringify(Array.from(visitedStops))).catch(console.error);
    },
    [location?.coords.latitude, location?.coords.longitude, setVisitedStops, stops, visitedStops],
  );

  useEffect(() => {
    if (!isRouteStarted || !location?.coords || !selectedData.route) return;

    const routeStops = selectedData.route.stops || [];

    checkIfStopIsVisited(routeStops);
    checkNextStop(routeStops);

    if (visitedStops.size === routeStops.length) {
      handleRouteCompletion();
      return;
    }

    if (nextStop.current && !visitedStops.has(nextStop.current.id)) {
      handleFetchRoute({
        begin: {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        },
        end: {
          latitude: nextStop.current.latitude,
          longitude: nextStop.current.longitude,
        },
      });
    }

    updateBusPosition();
  }, [
    checkIfStopIsVisited,
    checkNextStop,
    handleFetchRoute,
    handleRouteCompletion,
    isRouteStarted,
    location?.coords,
    selectedData.route,
    updateBusPosition,
    visitedStops,
  ]);

  useEffect(() => {
    if (tourGuide.driverHomeTour && canStart) {
      const timeout = setTimeout(() => {
        start();
      }, THREE_SECONDS_MS);

      return () => clearTimeout(timeout);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourGuide.driverHomeTour, canStart]);

  const handleOnStopTour = useCallback(async () => {
    try {
      await completedTour(user?.uid!, { driverHomeTour: false });
      handleUpdateTourGuide({ driverHomeTour: false });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Erro ao concluir o Tour.",
        position: "top",
      });
      console.log(error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    eventEmitter?.on("stop", handleOnStopTour);

    return () => {
      eventEmitter?.off("stop", handleOnStopTour);
    };
  }, [eventEmitter, handleOnStopTour]);

  const onPresStopMarker = (stopId: string) => {
    const stop = stops.find((stop) => String(stop.id) === stopId);

    if (stop) {
      setStopInfo({ open: true, stop });
    }
  };

  const onDismissStopInfo = () => {
    setStopInfo({ open: false, stop: null });
  };

  const isLoading = !location || loadingStops || loadingBuses || loadingRoutes;

  if (errorMsg && !isLoading) {
    return (
      <ThemedView>
        <Text>{errorMsg}</Text>
      </ThemedView>
    );
  }

  if (isLoading) return <Loading />;

  return (
    <ThemedView>
      <TourGuideZoneByPosition
        shape="rectangle"
        left={0}
        bottom={-50}
        height="10%"
        width="100%"
        zone={1}
        text="Clique aqui para iniciar uma nova rota. Em seguida, você poderá selecionar o trajeto desejado e o ônibus correspondente para começar a viagem."
        isTourGuide
      />

      <TourGuideZoneByPosition
        shape="rectangle"
        left={0}
        bottom={200}
        height="100%"
        width="100%"
        zone={2}
        text="Após o início, o mapa exibirá o trajeto selecionado. Durante a viagem, você poderá atualizar o número de passageiros no veículo conforme necessário. Para encerrar, clique no botão 'Finalizar Viagem' ao concluir o percurso."
        isTourGuide
      />

      <LeafletMap
        tileLayerUrl="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png"
        zoomControlPosition="topleft"
        userLocation={{
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          title: "Minha Localização",
          icon: USER_LOCATION_ICON,
          type: "user",
        }}
        stops={stops.map((stop) => ({
          id: String(stop.id),
          latitude: stop.latitude,
          longitude: stop.longitude,
          title: stop.name,
          type: "stop",
          icon: STOP_LOCATION_ICON,
        }))}
        polylines={[
          {
            coordinates: route.route,
            weight: 2,
            color: "red",
          },
        ]}
        onMarkerClick={(marker) => {
          if (marker.type === "stop") {
            onPresStopMarker(String(marker.id));
          }
        }}
      />

      <StopInfo open={stopInfo.open} stop={stopInfo.stop} onDismiss={onDismissStopInfo} />

      <CustomDialog
        visible={isStartRouteModalOpen}
        title="Iniciar Rota"
        onDismiss={closeModalStartRoute}
        content={<StartRouteForm routes={routes} buses={buses} onStartRoute={handleStartRoute} />}
      />

      <CustomDialog
        visible={isStopRouteModalOpen}
        title="Finalizar Viagem"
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
        durationInSeconds={route.durationInSeconds}
      />
    </ThemedView>
  );
}
