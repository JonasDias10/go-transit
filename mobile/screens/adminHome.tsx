import { LeafletMap } from "@/components/LeafletMap";
import { Loading } from "@/components/Loading";
import { StopInfo } from "@/components/StopInfo";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/hooks/useAuth";
import { useStops } from "@/hooks/useStops";
import { useUserLocation } from "@/hooks/useUserLocation";
import { completedTour } from "@/services/userService";
import { LatLng } from "@/types/latLng";
import { Stop } from "@/types/stop";
import { STOP_LOCATION_ICON, USER_LOCATION_ICON } from "@/utils/iconsMap";
import { ONE_SECOND_MS, TEN_SECONDS_MS, THREE_SECONDS_MS } from "@/utils/times";
import * as Location from "expo-location";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ProgressBar, Text } from "react-native-paper";
import Toast from "react-native-toast-message";
import { TourGuideZoneByPosition, useTourGuideController } from "rn-tourguide";

export default function AdminHomeScreen() {
  const [addingNewStop, setAddingNewStop] = useState(false);

  const [stopInfo, setStopInfo] = useState({
    open: false,
    stop: {} as Stop | null,
  });

  const { user, tourGuide, handleUpdateTourGuide } = useAuth();

  const { canStart, start, eventEmitter } = useTourGuideController();

  const { stops, loading: loadingStops } = useStops();

  const { errorMsg, location } = useUserLocation({
    accuracy: Location.Accuracy.High,
    distanceIntervalInMeters: 10,
    enableHighAccuracy: false,
    timeInterval: TEN_SECONDS_MS,
  });

  useEffect(() => {
    if (tourGuide.adminHomeTour && canStart) {
      const timeout = setTimeout(() => {
        start();
      }, THREE_SECONDS_MS);

      return () => clearTimeout(timeout);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourGuide.adminHomeTour, canStart]);

  const handleOnStopTour = useCallback(async () => {
    try {
      await completedTour(user?.uid!, { adminHomeTour: false });
      handleUpdateTourGuide({ adminHomeTour: false });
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

  const onPresStopMarker = useCallback(
    (stopId: string) => {
      const stop = stops.find((stop) => String(stop.id) === stopId);

      if (stop) {
        setStopInfo({ open: true, stop });
      }
    },
    [stops],
  );

  const onDismissStopInfo = useCallback(() => {
    setStopInfo({ open: false, stop: null });
  }, []);

  const onMapPress = useCallback(({ latitude, longitude }: LatLng) => {
    setAddingNewStop(true);

    const timeout = setTimeout(() => {
      setAddingNewStop(false);

      router.navigate("/(tabs)/(admin)/");

      router.push({
        pathname: "/(tabs)/(admin)/stops",
        params: { lat: latitude, lng: longitude },
      });
    }, ONE_SECOND_MS);

    return () => clearTimeout(timeout);
  }, []);

  const isLoading = !location || loadingStops;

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
        bottom={200}
        height="100%"
        width="100%"
        zone={1}
        text="Selecione uma parada para visualizar suas informações. Você também pode criar novas paradas pressionando diretamente no mapa no local desejado ou, se preferir, acessar a tela de gerenciamento para criar paradas, ônibus e rotas."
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
        onLongPress={onMapPress}
        onMarkerClick={(marker) => {
          if (marker.type === "stop") {
            onPresStopMarker(String(marker.id));
          }
        }}
      />

      <StopInfo open={stopInfo.open} stop={stopInfo.stop} onDismiss={onDismissStopInfo} />

      {addingNewStop && (
        <ProgressBar indeterminate color="blue" style={{ position: "absolute", bottom: 10, left: 10, right: 10 }} />
      )}
    </ThemedView>
  );
}
