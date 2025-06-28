import { db } from "@/config/firebase";
import { useAuth } from "@/hooks/useAuth";
import { BUSES_COLLECTION_NAME } from "@/services/collections";
import { Bus } from "@/types/bus";
import { collection, onSnapshot } from "firebase/firestore";
import { createContext, useEffect, useMemo, useState } from "react";
import { ContextProps } from "./contextTypes";

type BusContextType = {
  buses: Bus[];
  loading: boolean;
  error: string | null;
};

export const BusContext = createContext<BusContextType | null>(null);

export const BusProvider: React.FC<ContextProps> = ({ children }) => {
  const { authenticated } = useAuth();

  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authenticated) {
      setLoading(true);

      const collectionRef = collection(db, BUSES_COLLECTION_NAME);

      const unsubscribe = onSnapshot(
        collectionRef,
        (snapshot) => {
          const array = snapshot.docs.map(
            (doc) =>
              ({
                id: doc.id,
                ...doc.data(),
              }) as Bus,
          );

          setBuses(array);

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
    return { buses: buses ?? [], loading, error };
  }, [buses, loading, error]);

  return <BusContext.Provider value={memorizedValue}>{children}</BusContext.Provider>;
};
