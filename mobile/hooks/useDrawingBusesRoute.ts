import { fetchOSRMRouteFromManyPoints } from "@/services/osrmService";
import { Bus } from "@/types/bus";
import { LatLng } from "@/types/latLng";
import { Route } from "@/types/route";
import { generatePolylineColorById } from "@/utils/map";
import { ONE_HOUR_MS } from "@/utils/times";
import { useQueries } from "@tanstack/react-query";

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

export const useDrawingBusesRoute = ({ busesOnRoute, routes }: Props): ReturnType[] => {
  const busIdsOnRoute = busesOnRoute.map((bus) => bus.id);

  const validRoutes = routes.filter(
    (route) => route.buses.some((bus) => busIdsOnRoute.includes(bus.id)) && route.stops.length > 0,
  );

  const busPositionsByRouteId = busesOnRoute.reduce(
    (acc, bus) => {
      bus.routes.forEach((route) => {
        acc[route.id] = bus.currentPosition;
      });
      return acc;
    },
    {} as Record<string, LatLng>,
  );

  const routeQueries = useQueries({
    queries: validRoutes.map((route) => {
      const stopsKey = route.stops.map((stop) => `${stop.latitude},${stop.longitude}`).join("|");

      return {
        queryKey: ["route", route.id, stopsKey],
        queryFn: async () => {
          const busPosition = busPositionsByRouteId[route.id];

          const points = [
            ...(busPosition ? [busPosition] : []),
            ...route.stops.map((stop) => ({
              latitude: stop.latitude,
              longitude: stop.longitude,
            })),
          ];

          const coordinates = await fetchOSRMRouteFromManyPoints(points);

          return {
            coordinates,
            weight: 2,
            color: generatePolylineColorById(route.id),
          };
        },
        staleTime: ONE_HOUR_MS,
      };
    }),
  });

  return routeQueries
    .map((query) => ({
      coordinates: query.data?.coordinates || [],
      weight: query.data?.weight || 2,
      color: query.data?.color || "#F00000",
      isLoading: query.isLoading,
    }))
    .filter((item) => item.coordinates.length > 0 && !item.isLoading);
};
