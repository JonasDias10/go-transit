import { db } from "@/config/firebase";
import { useAuth } from "@/hooks/useAuth";
import { useBuses } from "@/hooks/useBuses";
import { useStops } from "@/hooks/useStops";
import { Bookmark } from "@/types/bookmark";
import { Bus } from "@/types/bus";
import { Stop } from "@/types/stop";
import { doc, onSnapshot } from "firebase/firestore";
import { createContext, useEffect, useMemo, useState } from "react";
import { ContextProps } from "./contextTypes";

const COLLECTION_NAME = "bookmarks";

type BookmarkType = {
  buses: Bus[];
  stops: Stop[];
};

type BookmarkContextType = {
  bookmarks: BookmarkType;
  loading: boolean;
  error: string | null;
};

export const BookmarkContext = createContext<BookmarkContextType | null>(null);

export const BookmarkProvider: React.FC<ContextProps> = ({ children }) => {
  const { user } = useAuth();

  const { buses, loading: loadingBuses } = useBuses();
  const { stops, loading: loadingStops } = useStops();

  const [bookmarks, setBookmarks] = useState<Bookmark | null>(null);
  const [loadingBookmarks, setLoadingBookmarks] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      const docRef = doc(db, COLLECTION_NAME, user.uid);

      const unsubscribe = onSnapshot(
        docRef,
        (docSnap) => {
          const data = docSnap.exists() ? (docSnap.data() as Bookmark) : null;

          setBookmarks(data);

          setLoadingBookmarks(false);
        },
        (err) => {
          console.error(`Erro ao escutar bookmarks: ${err}`);
          setError(err.message);
          setLoadingBookmarks(false);
        },
      );
      return () => unsubscribe();
    }
  }, [user]);

  const busesMap = useMemo(() => {
    return new Map(buses.map((bus) => [bus.id, bus]));
  }, [buses]);

  const stopsMap = useMemo(() => {
    return new Map(stops.map((stop) => [stop.id, stop]));
  }, [stops]);

  const getBuses = () => {
    return bookmarks?.busBookmarks
      ? bookmarks.busBookmarks.filter(({ busId }) => busesMap.has(busId)).map(({ busId }) => busesMap.get(busId) as Bus)
      : [];
  };

  const getStops = () => {
    return bookmarks?.stopBookmarks
      ? bookmarks.stopBookmarks
          .filter(({ stopId }) => stopsMap.has(stopId))
          .map(({ stopId }) => stopsMap.get(stopId) as Stop)
      : [];
  };

  const memorizedValue = useMemo(() => {
    const loading = loadingBuses || loadingStops || loadingBookmarks;

    const contextBookmarks: BookmarkType = {
      buses: getBuses(),
      stops: getStops(),
    };

    return {
      bookmarks: contextBookmarks,
      loading,
      error,
    };
  }, [bookmarks, loadingBuses, loadingStops, loadingBookmarks, error]);

  return <BookmarkContext.Provider value={memorizedValue}>{children}</BookmarkContext.Provider>;
};
