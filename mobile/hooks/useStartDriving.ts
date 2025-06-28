import { stopBus } from "@/services/busService";
import { multiGet, removeAsyncStorage, setAsyncStorage } from "@/services/localStorageService";
import { Bus } from "@/types/bus";
import { Route } from "@/types/route";
import { useCallback, useEffect, useMemo, useState } from "react";
import Toast from "react-native-toast-message";
import { useModalManager } from "./useModalManager";
import { useRouteOnMap } from "./useRoute";

export const useStartDriving = () => {
  const [visitedStops, setVisitedStops] = useState<Set<string>>(new Set());
  const [isLoadingStopRoute, setIsLoadingStopRoute] = useState(false);

  const [selectedData, setSelectedData] = useState({
    route: null as Route | null,
    bus: null as Bus | null,
  });

  const { handleFetchRoute, route, clearRoute } = useRouteOnMap();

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

  useEffect(() => {
    const getStoredData = () => {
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

    getStoredData();
  }, [setVisitedStops]);

  const isRouteStarted = useMemo(() => !!selectedData.route && !!selectedData.bus, [selectedData]);

  const handleStartRoute = useCallback(
    (route: Route, bus: Bus) => {
      setSelectedData({ route, bus });
      closeModalStartRoute();

      try {
        setAsyncStorage("selectedData", JSON.stringify({ route, bus }));
      } catch (error) {
        console.error(error);
      }
    },
    [closeModalStartRoute],
  );

  const handleFabAction = useCallback(() => {
    const action = isRouteStarted ? openStopRouteModal : openModalStartRoute;
    action();
  }, [isRouteStarted, openModalStartRoute, openStopRouteModal]);

  const handleStopRoute = useCallback(async () => {
    try {
      setIsLoadingStopRoute(true);

      await removeAsyncStorage("selectedData");
      await removeAsyncStorage("visitedStops");

      const busId = String(selectedData?.bus?.id);
      await stopBus(busId);
      closeStopRouteModal();
      setSelectedData({ route: null, bus: null });

      clearRoute();

      Toast.show({
        type: "success",
        text1: "Rota Finalizada!",
        position: "top",
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Erro ao Finalizar a Rota!",
        position: "top",
      });

      console.error(error);
    } finally {
      setIsLoadingStopRoute(false);
    }
  }, [clearRoute, closeStopRouteModal, selectedData?.bus?.id]);

  const memorizedValue = useMemo(() => {
    return {
      isRouteStarted,
      handleFabAction,
      isStartRouteModalOpen,
      isStopRouteModalOpen,
      handleStartRoute,
      selectedData,
      visitedStops,
      setVisitedStops,
      closeModalStartRoute,
      closeStopRouteModal,
      handleStopRoute,
      isLoadingStopRoute,
      handleFetchRoute,
      route,
      clearRoute,
    };
  }, [
    isRouteStarted,
    handleFabAction,
    isStartRouteModalOpen,
    isStopRouteModalOpen,
    handleStartRoute,
    selectedData,
    visitedStops,
    closeModalStartRoute,
    closeStopRouteModal,
    handleStopRoute,
    isLoadingStopRoute,
    handleFetchRoute,
    route,
    clearRoute,
  ]);

  return memorizedValue;
};
