import { useAuth } from "@/hooks/useAuth";
import { getCompleteBookmarks } from "@/services/bookmarkService";
import { CompleteBookmarks } from "@/types/bookmark";
import { useQuery } from "@tanstack/react-query";
import { createContext, useMemo } from "react";
import { ContextProps } from "./contextTypes";

type BookmarkContextType = {
  bookmarks: CompleteBookmarks;
  loadingBookmarks: boolean;
  refetchBookmarks: VoidFunction;
};

export const BookmarkContext = createContext<BookmarkContextType | null>(null);

export const BookmarkProvider: React.FC<ContextProps> = ({ children }) => {
  const { user } = useAuth();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["bookmarks", user?.uid],
    queryFn: () => getCompleteBookmarks(user?.uid ?? ""),
    enabled: !!user?.uid,
  });

  const memorizedValue = useMemo(() => {
    return {
      bookmarks: data ?? { buses: [], stops: [] },
      loadingBookmarks: isLoading,
      refetchBookmarks: refetch,
    };
  }, [data, isLoading, refetch]);

  return <BookmarkContext.Provider value={memorizedValue}>{children}</BookmarkContext.Provider>;
};
