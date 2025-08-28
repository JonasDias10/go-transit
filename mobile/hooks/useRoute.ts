import { fetchOSRMRoute, RouteResponse } from "@/services/osrmService";
import { LatLng } from "@/types/latLng";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";

type RouteType = {
  begin: LatLng;
  end: LatLng;
  profile?: "car" | "bike" | "foot";
};

export const useRouteOnMap = () => {
  const [cords, setCords] = useState<RouteType>();
  const [route, setRoute] = useState<RouteResponse>({ route: [], durationInSeconds: 0 });

  const handleFetchRoute = useCallback(({ begin, end, profile }: RouteType) => {
    setCords({ begin, end, profile });
  }, []);

  const clearRoute = useCallback(() => {
    setCords(undefined);
    setRoute({ route: [], durationInSeconds: 0 });
  }, []);

  const { data: routeData, isLoading: loadingRoute } = useQuery({
    queryKey: ["route", cords],
    enabled: !!cords,
    queryFn: () => fetchOSRMRoute(cords!),
  });

  useMemo(() => {
    setRoute(routeData || { route: [], durationInSeconds: 0 });
  }, [routeData]);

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
