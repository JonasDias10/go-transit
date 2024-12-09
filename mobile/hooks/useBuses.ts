import { BusContext } from "@/contexts/BusContext";
import { useContext } from "react";

export const useBuses = () => {
  const context = useContext(BusContext);

  if (!context) {
    throw new Error("useBuses must be used within a BusProvider");
  }

  return context;
};
