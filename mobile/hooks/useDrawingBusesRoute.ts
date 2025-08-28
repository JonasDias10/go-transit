import { fetchOSRMRouteFromManyPoints } from "@/services/osrmService";
import { Bus } from "@/types/bus";
import { LatLng } from "@/types/latLng";
import { Route } from "@/types/route";
import { generatePolylineColorById } from "@/utils/map";
import { ONE_HOUR_MS } from "@/utils/times";
import { useQueries } from "@tanstack/react-query";
import { useMemo } from "react";

type Props = {
  busesOnRoute: Bus[];
  routes: Route[];
};

type ReturnType = {
  coordinates: LatLng[];
  weight: number;
  color: string;
  isLoading: boolean;
};

const getStopsKey = (stops: LatLng[]) => JSON.stringify(stops.map((s) => [s.latitude, s.longitude]));

export const useDrawingBusesRoute = ({ busesOnRoute, routes }: Props): ReturnType[] => {
  const { validRoutes, busPositionsByRouteId } = useMemo(() => {
    const busIdsOnRoute = new Set(busesOnRoute.map((bus) => bus.id));

    const validRoutes = routes
      .filter((route) => route.buses.some((bus) => busIdsOnRoute.has(bus.id)) && route.stops.length > 0)
      .map((route) => ({
        ...route,
        stops: [...route.stops].sort((a, b) => a.orderInRoute - b.orderInRoute),
      }));

    const busPositionsByRouteId = busesOnRoute.reduce<Record<string, LatLng>>((acc, bus) => {
      bus.routes.forEach((route) => {
        acc[route.id] = bus.currentPosition;
      });
      return acc;
    }, {});

    return { validRoutes, busPositionsByRouteId };
  }, [routes, busesOnRoute]);

  const routeQueries = useQueries({
    queries: validRoutes.map((route) => {
      const stops = route.stops.map((stop) => ({
        latitude: stop.latitude,
        longitude: stop.longitude,
      }));
      const stopsKey = getStopsKey(stops);
      const busPosition = busPositionsByRouteId[route.id];

      return {
        queryKey: ["route", route.id, stopsKey, busPosition],
        queryFn: async () => {
          const points = [...(busPosition ? [busPosition] : []), ...stops];
          const coordinates = await fetchOSRMRouteFromManyPoints(points);

          return {
            coordinates,
            weight: 2,
            color: generatePolylineColorById(route.id),
          };
        },
        staleTime: ONE_HOUR_MS,
        enabled: stops.length > 0,
      };
    }),
  });

  return routeQueries.map((query) => ({
    coordinates: query.data?.coordinates ?? [],
    weight: query.data?.weight ?? 2,
    color: query.data?.color ?? "#F00000",
    isLoading: query.isLoading,
  }));
};
