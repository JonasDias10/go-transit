import { db } from "@/config/firebase";
import { useAuth } from "@/hooks/useAuth";
import { Stop } from "@/types/stop";
import { doc, onSnapshot } from "firebase/firestore";
import { createContext, useEffect, useMemo, useState } from "react";
import { ContextProps } from "./contextTypes";

const COLLECTION_NAME = "stops";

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
      const docRef = doc(db, COLLECTION_NAME, "all");

      const unsubscribe = onSnapshot(
        docRef,
        (docSnap) => {
          const data = docSnap.exists() ? docSnap.data() : [];

          const array = Object.values(data) as Stop[] | [];

          setStops(array);

          setLoading(false);
        },
        (err) => {
          console.error(`Erro ao escutar stops: ${err}`);
          setError(err.message);
          setLoading(false);
        },
      );

      return () => unsubscribe();
    }
  }, [authenticated]);

  const memorizedValue = useMemo(() => {
    return {
      stops: stops && stops.length > 0 ? stops : [],
      loading,
      error,
    };
  }, [stops, loading, error]);

  return <StopContext.Provider value={memorizedValue}>{children}</StopContext.Provider>;
};
