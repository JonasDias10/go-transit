import { db } from "@/config/firebase";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES_COLLECTION_NAME } from "@/services/collections";
import { Route } from "@/types/route";
import { collection, onSnapshot } from "firebase/firestore";
import { createContext, useEffect, useMemo, useState } from "react";
import { ContextProps } from "./contextTypes";

type RouteContextType = {
  routes: Route[];
  loading: boolean;
  error: string | null;
};

export const RouteContext = createContext<RouteContextType | null>(null);

export const RouteProvider: React.FC<ContextProps> = ({ children }) => {
  const { authenticated } = useAuth();

  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authenticated) {
      setLoading(true);

      const collectionRef = collection(db, ROUTES_COLLECTION_NAME);

      const unsubscribe = onSnapshot(
        collectionRef,
        (snapshot) => {
          const array = snapshot.docs.map(
            (doc) =>
              ({
                id: doc.id,
                ...doc.data(),
              }) as Route,
          );

          setRoutes(array);

          setLoading(false);
        },
        (err) => {
          setError(err.message);
          setLoading(false);
        },
      );

      return () => unsubscribe();
    }
  }, [authenticated]);

  const memorizedValue = useMemo(() => {
    return { routes: routes ?? [], loading, error };
  }, [routes, loading, error]);

  return <RouteContext.Provider value={memorizedValue}>{children}</RouteContext.Provider>;
};
