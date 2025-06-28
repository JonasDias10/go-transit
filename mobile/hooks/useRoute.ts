import { fetchOSRMRoute, RouteResponse } from "@/services/osrmService";
import { LatLng } from "@/types/latLng";
import { useCallback, useEffect, useMemo, useState } from "react";

type RouteType = {
  begin: LatLng;
  end: LatLng;
  profile?: "car" | "bike" | "foot";
};

export const useRouteOnMap = () => {
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [cords, setCords] = useState<RouteType>();
  const [route, setRoute] = useState<RouteResponse>({ route: [], durationInSeconds: 0 });

  const handleFetchRoute = useCallback(({ begin, end, profile }: RouteType) => {
    setCords({ begin, end, profile });
  }, []);

  const clearRoute = useCallback(() => {
    setCords(undefined);
    setRoute({ route: [], durationInSeconds: 0 });
  }, []);

  const fetchRoute = useCallback(async () => {
    try {
      if (!cords) return { route: [], durationInSeconds: 0 };

      const route = await fetchOSRMRoute(cords);

      return route;
    } catch (error) {
      console.error(error);

      return { route: [], durationInSeconds: 0 };
    }
  }, [cords]);

  useEffect(() => {
    const getRoute = async () => {
      setLoadingRoute(true);
      const route = await fetchRoute();
      setRoute(route);
      setLoadingRoute(false);
    };

    getRoute();
  }, [cords, fetchRoute]);

  return useMemo(
    () => ({
      loadingRoute,
      route,
      handleFetchRoute,
      clearRoute,
    }),
    [loadingRoute, route, handleFetchRoute, clearRoute],
  );
};
