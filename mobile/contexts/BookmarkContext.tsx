import { db } from "@/config/firebase";
import { useAuth } from "@/hooks/useAuth";
import { Bookmark } from "@/types/bookmark";
import { doc, onSnapshot } from "firebase/firestore";
import { createContext, useEffect, useMemo, useState } from "react";
import { ContextProps } from "./contextTypes";

const COLLECTION_NAME = "bookmarks";

type BookmarkContextType = {
  bookmarks: Bookmark | null;
  loading: boolean;
  error: string | null;
};

export const BookmarkContext = createContext<BookmarkContextType | null>(null);

export const BookmarkProvider: React.FC<ContextProps> = ({ children }) => {
  const { user } = useAuth();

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

  const memorizedValue = useMemo(() => {
    const loading = loadingBookmarks;

    return {
      bookmarks,
      loading,
      error,
    };
  }, [bookmarks, loadingBookmarks, error]);

  return <BookmarkContext.Provider value={memorizedValue}>{children}</BookmarkContext.Provider>;
};
