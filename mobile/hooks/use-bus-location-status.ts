import { getBusLocationStatus, subscribeToBusLocationStatus } from "@/services/bus-location-status"
import { useSyncExternalStore } from "react"

export const useBusLocationStatus = () => useSyncExternalStore(subscribeToBusLocationStatus, getBusLocationStatus)
