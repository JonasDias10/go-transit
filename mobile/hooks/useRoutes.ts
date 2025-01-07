import { RouteContext } from "@/contexts/RouteContext";
import { useContext } from "react";

export const useRoutes = () => {
  const context = useContext(RouteContext);

  if (!context) {
    throw new Error("useRoutes must be used within a RouteProvider");
  }

  return context;
};
