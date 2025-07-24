import { useAuth } from "@/hooks/useAuth";
import { getAllRoutes } from "@/services/routeService";
import { Route } from "@/types/route";
import { useQuery } from "@tanstack/react-query";
import { createContext, useMemo } from "react";
import { ContextProps } from "./contextTypes";

type RouteContextType = {
  routes: Route[];
  loadingRoutes: boolean;
  refetchRoutes: VoidFunction;
};

export const RouteContext = createContext<RouteContextType | null>(null);

export const RouteProvider: React.FC<ContextProps> = ({ children }) => {
  const { authenticated } = useAuth();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["routes"],
    queryFn: getAllRoutes,
    enabled: authenticated,
  });

  const memorizedValue = useMemo(() => {
    return {
      routes: data ?? [],
      loadingRoutes: isLoading,
      refetchRoutes: refetch,
    };
  }, [data, isLoading, refetch]);

  return <RouteContext.Provider value={memorizedValue}>{children}</RouteContext.Provider>;
};
