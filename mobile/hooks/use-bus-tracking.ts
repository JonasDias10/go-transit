import { BusTrackingContext } from "@/contexts"
import { useContext } from "react"

export const useBusTracking = () => {
  const context = useContext(BusTrackingContext)

  if (!context) {
    throw new Error("useBusTracking must be used within a BusTrackingProvider")
  }

  return context
}
