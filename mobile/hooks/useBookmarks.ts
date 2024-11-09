import { BookmarkContext } from "@/contexts/BookmarkContext";
import { useContext } from "react";

export const useBookmarks = () => {
  const context = useContext(BookmarkContext);

  if (!context) {
    throw new Error("useBookmarks must be used within a BookmarkProvider");
  }

  return context;
};
