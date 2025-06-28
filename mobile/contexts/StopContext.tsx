import { db } from "@/config/firebase";
import { useAuth } from "@/hooks/useAuth";
import { STOPS_COLLECTION_NAME } from "@/services/collections";
import { Stop } from "@/types/stop";
import { collection, onSnapshot } from "firebase/firestore";
import { createContext, useEffect, useMemo, useState } from "react";
import { ContextProps } from "./contextTypes";

type StopContextType = {
  stops: Stop[];
  loading: boolean;
  error: string | null;
};

export const StopContext = createContext<StopContextType | null>(null);

export const StopProvider: React.FC<ContextProps> = ({ children }) => {
  const { authenticated } = useAuth();

  const [stops, setStops] = useState<Stop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authenticated) {
      setLoading(true);

      const collectionRef = collection(db, STOPS_COLLECTION_NAME);

      const unsubscribe = onSnapshot(
        collectionRef,
        (snapshot) => {
          const array = snapshot.docs.map(
            (doc) =>
              ({
                id: doc.id,
                ...doc.data(),
              }) as Stop,
          );

          setStops(array);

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
    return { stops: stops ?? [], loading, error };
  }, [stops, loading, error]);

  return <StopContext.Provider value={memorizedValue}>{children}</StopContext.Provider>;
};
