import { BusInfo } from "@/components/BusInfo";
import { LeafletMap } from "@/components/LeafletMap";
import { Loading } from "@/components/Loading";
import { SearchStops } from "@/components/SearchStops";
import { StopInfo } from "@/components/StopInfo";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/hooks/useAuth";
import { useBusAndStopInfos } from "@/hooks/useBusAndStopInfos";
import { useBuses } from "@/hooks/useBuses";
import { useDrawingBusesRoute } from "@/hooks/useDrawingBusesRoute";
import { useRouteOnMap } from "@/hooks/useRoute";
import { useRoutes } from "@/hooks/useRoutes";
import { useStops } from "@/hooks/useStops";
import { useUserLocation } from "@/hooks/useUserLocation";
import { completedTour } from "@/services/userService";
import { Stop } from "@/types/stop";
import { BUS_LOCATION_ICON, STOP_LOCATION_ICON, USER_LOCATION_ICON } from "@/utils/iconsMap";
import { TEN_SECONDS_MS, THREE_SECONDS_MS } from "@/utils/times";
import * as Location from "expo-location";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Text } from "react-native-paper";
import Toast from "react-native-toast-message";
import { TourGuideZoneByPosition, useTourGuideController } from "rn-tourguide";

export default function UserHomeScreen() {
  const { tourGuide, user, refetchUserData } = useAuth();
  const [selectedStop, setSelectedStop] = useState<Stop | null>(null);
  const { start, eventEmitter, canStart } = useTourGuideController();
  const { busInfo, stopInfo, openBusInfo, closeBusInfo, openStopInfo, closeStopInfo } = useBusAndStopInfos();
  const { stops, loadingStops } = useStops();
  const { buses, loadingBuses } = useBuses();
  const { routes, loadingRoutes } = useRoutes();

  const { errorMsg, location } = useUserLocation({
    accuracy: Location.Accuracy.High,
    distanceIntervalInMeters: 10,
    enableHighAccuracy: false,
    timeInterval: TEN_SECONDS_MS,
  });

  const { handleFetchRoute, route, clearRoute } = useRouteOnMap();

  const filteredBuses = useMemo(() => {
    if (!buses) return [];

    return buses.filter((bus) => bus.onRoute);
  }, [buses]);

  const busRoutes = useDrawingBusesRoute({
    busesOnRoute: filteredBuses,
    routes,
  });

  useEffect(() => {
    if (tourGuide.userHomeTour && canStart) {
      const timeout = setTimeout(() => {
        start();
      }, THREE_SECONDS_MS);

      return () => clearTimeout(timeout);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourGuide.userHomeTour, canStart]);

  const handleOnStopTour = useCallback(async () => {
    try {
      await completedTour(user?.uid!, { userHomeTour: false });
      refetchUserData();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Erro ao concluir o Tour.",
        position: "top",
      });
      console.log(error);
    }
  }, [user?.uid, refetchUserData]);

  useEffect(() => {
    eventEmitter?.on("stop", handleOnStopTour);

    return () => {
      eventEmitter?.off("stop", handleOnStopTour);
    };
  }, [eventEmitter, handleOnStopTour]);

  useEffect(() => {
    const fetchRoute = () => {
      if (location?.coords && selectedStop) {
        handleFetchRoute({
          begin: {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          },
          end: {
            latitude: selectedStop.latitude,
            longitude: selectedStop.longitude,
          },
          profile: "foot",
        });
      }
    };

    fetchRoute();
  }, [handleFetchRoute, location, selectedStop]);

  const onPresStopMarker = useCallback(
    (stopId: string) => {
      const stop = stops.find((stop) => String(stop.id) === stopId);

      if (stop) openStopInfo(stop);
    },
    [openStopInfo, stops],
  );

  const onPresBusMarker = useCallback(
    (busId: string) => {
      const bus = buses.find((bus) => String(bus.id) === busId);

      if (bus) openBusInfo(bus);
    },
    [buses, openBusInfo],
  );

  const isLoading = loadingBuses || loadingStops || !location || loadingRoutes;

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
        top={100}
        left={0}
        height={60}
        width="100%"
        zone={1}
        text="Busque um destino e selecione para ver o melhor trajeto até ele."
        isTourGuide
      />

      <TourGuideZoneByPosition
        shape="rectangle"
        left={0}
        bottom={200}
        height="100%"
        width="100%"
        zone={2}
        text="Selecione paradas ou ônibus para ver suas informações e até mesmo favoritá-los."
        isTourGuide
      />

      <LeafletMap
        tileLayerUrl="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png"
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
        buses={filteredBuses.map((bus) => ({
          id: String(bus.id),
          latitude: bus.currentPosition.latitude,
          longitude: bus.currentPosition.longitude,
          title: bus.name,
          type: "bus",
          icon: BUS_LOCATION_ICON,
        }))}
        polylines={[
          {
            coordinates: route.route,
            weight: 2,
            color: "red",
          },
          ...busRoutes.map((busRoute) => ({
            coordinates: busRoute.coordinates,
            weight: busRoute.weight,
            color: busRoute.color,
          })),
        ]}
        onMarkerClick={(marker) => {
          if (marker.type === "stop") {
            onPresStopMarker(String(marker.id));
          } else if (marker.type === "bus") {
            onPresBusMarker(String(marker.id));
          }
        }}
      />

      <SearchStops
        stops={stops}
        setSelectedStop={setSelectedStop}
        selectedStop={selectedStop}
        clearRoute={clearRoute}
      />

      <StopInfo open={stopInfo.open} stop={stopInfo.stop} onDismiss={closeStopInfo} />

      <BusInfo open={busInfo.open} bus={busInfo.bus} onDismiss={closeBusInfo} />
    </ThemedView>
  );
}
