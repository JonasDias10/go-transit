import { useAuth } from "@/hooks/useAuth";
import { getAllStops } from "@/services/stopService";
import { Stop } from "@/types/stop";
import { useQuery } from "@tanstack/react-query";
import { createContext, useMemo } from "react";
import { ContextProps } from "./contextTypes";

type StopContextType = {
  stops: Stop[];
  loadingStops: boolean;
  refreshStops: VoidFunction;
};

export const StopContext = createContext<StopContextType | null>(null);

export const StopProvider: React.FC<ContextProps> = ({ children }) => {
  const { authenticated } = useAuth();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["stops"],
    queryFn: getAllStops,
    enabled: authenticated,
  });

  const memorizedValue = useMemo(() => {
    return {
      stops: data ?? [],
      loadingStops: isLoading,
      refreshStops: refetch,
    };
  }, [data, isLoading, refetch]);

  return <StopContext.Provider value={memorizedValue}>{children}</StopContext.Provider>;
};
