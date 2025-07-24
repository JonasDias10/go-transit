import { db } from "@/config/firebase";
import { useAuth } from "@/hooks/useAuth";
import { BUSES_COLLECTION_NAME } from "@/services/collections";
import { Bus } from "@/types/bus";
import { collection, onSnapshot } from "firebase/firestore";
import { createContext, useEffect, useMemo, useState } from "react";
import { ContextProps } from "./contextTypes";

type BusContextType = {
  buses: Bus[];
  loadingBuses: boolean;
};

export const BusContext = createContext<BusContextType | null>(null);

export const BusProvider: React.FC<ContextProps> = ({ children }) => {
  const { authenticated } = useAuth();

  const [buses, setBuses] = useState<Bus[]>([]);
  const [loadingBuses, setLoadingBuses] = useState(true);

  useEffect(() => {
    if (authenticated) {
      setLoadingBuses(true);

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

          setLoadingBuses(false);
        },
        () => setLoadingBuses(false),
      );

      return () => unsubscribe();
    }
  }, [authenticated]);

  const memorizedValue = useMemo(() => {
    return {
      buses: buses ?? [],
      loadingBuses,
    };
  }, [buses, loadingBuses]);

  return <BusContext.Provider value={memorizedValue}>{children}</BusContext.Provider>;
};
