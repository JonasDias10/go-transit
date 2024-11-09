import { db } from "@/config/firebase";
import { useAuth } from "@/hooks/useAuth";
import { Bookmark } from "@/types/bookmark";
import { doc, onSnapshot } from "firebase/firestore";
import { createContext, useEffect, useState } from "react";

const COLLECTION_NAME = "bookmarks";

type BookmarkContextType = {
  bookmarks: Bookmark | null;
  loading: boolean;
  error: string | null;
};

export const BookmarkContext = createContext<BookmarkContextType | null>(null);

export const BookmarkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState<Bookmark | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      const docRef = doc(db, COLLECTION_NAME, user.uid);

      const unsubscribe = onSnapshot(
        docRef,
        (docSnap) => {
          const data = docSnap.exists() ? (docSnap.data() as Bookmark) : null;
          setBookmarks(data);

          setLoading(false);
        },
        (err) => {
          console.error(`Erro ao escutar bookmarks: ${err}`);
          setError(err.message);
          setLoading(false);
        },
      );
      return () => unsubscribe();
    }
  }, [user]);

  return <BookmarkContext.Provider value={{ bookmarks, loading, error }}>{children}</BookmarkContext.Provider>;
};
