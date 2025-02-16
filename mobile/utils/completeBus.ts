import { Bus } from "@/types/bus";
import { Route } from "@/types/route";
import { Stop } from "@/types/stop";

export const completedBus = (bus: Bus, routesMap: Map<string, Route>, stopsMap: Map<string, Stop>) => {
  const busRoutes = bus.routes ? bus.routes.map(({ id }) => routesMap.get(id) as Route) : [];

  const busStops = new Set(
    busRoutes
      .map((bus) => bus?.stops || [])
      .flat()
      .map(({ id }) => stopsMap.get(id) as Stop),
  );

  return {
    ...bus,
    stops: Array.from(busStops),
  };
};
