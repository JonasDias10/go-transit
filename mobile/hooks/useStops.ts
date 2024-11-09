import { StopContext } from "@/contexts/StopContext";
import { useContext } from "react";

export const useStops = () => {
  const context = useContext(StopContext);

  if (!context) {
    throw new Error("useStops must be used within a StopProvider");
  }

  return context;
};
