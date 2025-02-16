import { Bus } from "@/types/bus";
import { Route } from "@/types/route";
import { Stop } from "@/types/stop";

export const completedStop = (stop: Stop, routesMap: Map<string, Route>, busesMap: Map<string, Bus>) => {
  const stopRoutes = stop.routes ? stop.routes.map(({ id }) => routesMap.get(id) as Route) : [];

  const stopBuses = new Set(
    stopRoutes
      .map((stop) => stop?.buses || [])
      .flat()
      .map(({ id }) => busesMap.get(id) as Bus),
  );

  return {
    ...stop,
    buses: Array.from(stopBuses),
  };
};
