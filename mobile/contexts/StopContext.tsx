import { db } from "@/config/firebase";
import { useAuth } from "@/hooks/useAuth";
import { Stop } from "@/types/stop";
import { doc, onSnapshot } from "firebase/firestore";
import { createContext, useEffect, useState } from "react";

const COLLECTION_NAME = "stops";

type StopContextType = {
  stops: Stop[] | null;
  loading: boolean;
  error: string | null;
};

export const StopContext = createContext<StopContextType | null>(null);

export const StopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authenticated } = useAuth();

  const [stops, setStops] = useState<Stop[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authenticated) {
      const docRef = doc(db, COLLECTION_NAME, "all");

      const unsubscribe = onSnapshot(
        docRef,
        (docSnap) => {
          const data = docSnap.exists() ? (docSnap.data() as Stop[]) : [];
          setStops(data);

          setLoading(false);
        },
        (err) => {
          console.error(`Erro ao escutar paradas: ${err}`);
          setError(err.message);
          setLoading(false);
        },
      );

      return () => unsubscribe();
    }
  }, []);

  return <StopContext.Provider value={{ stops, loading, error }}>{children}</StopContext.Provider>;
};
