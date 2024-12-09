import { db } from "@/config/firebase";
import { useAuth } from "@/hooks/useAuth";
import { Bus } from "@/types/bus";
import { doc, onSnapshot } from "firebase/firestore";
import { createContext, useEffect, useState } from "react";
import { ContextProps } from "./contextTypes";

const COLLECTION_NAME = "buses";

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
      const docRef = doc(db, COLLECTION_NAME, "all");

      const unsubscribe = onSnapshot(
        docRef,
        (docSnap) => {
          const data = docSnap.exists() ? docSnap.data() : [];

          const array = Object.values(data) as Bus[] | [];

          setBuses(array);

          setLoading(false);
        },
        (err) => {
          console.error(`Erro ao escutar buses: ${err}`);
          setError(err.message);
          setLoading(false);
        },
      );

      return () => unsubscribe();
    }
  }, [authenticated]);

  return <BusContext.Provider value={{ buses, loading, error }}>{children}</BusContext.Provider>;
};
