import { useAuth } from "@/auth/use-auth"
import { supabase } from "@/lib/supabase"
import { getNearbyBuses } from "@/services/bus-service"
import { ChildrenProps, Nullable } from "@/types/app"
import { Bus } from "@/types/buses"
import { LatLng } from "@/types/latLng"
import { NearbyBus } from "@/types/nearby"
import { getDistanceFromLatLonInKm } from "@/utils/location-utils"
import { useQuery } from "@tanstack/react-query"
import * as Location from "expo-location"
import { createContext, useEffect, useMemo, useRef, useState } from "react"

type ContextType = {
  buses: NearbyBus[]
  location: Nullable<Location.LocationObject>
}

const transformBusToNearbyBus = (bus: Bus, userLocation?: LatLng): NearbyBus => {
  const distanceKm =
    userLocation && bus.current_latitude && bus.current_longitude
      ? getDistanceFromLatLonInKm({
          loc1: userLocation,
          loc2: {
            latitude: bus.current_latitude,
            longitude: bus.current_longitude,
          },
        })
      : Infinity

  return {
    id: bus.id,
    name: bus.name,
    license_plate: bus.license_plate,
    eta_to_next_stop_in_seconds: bus.eta_to_next_stop_in_seconds,
    next_stop_id: bus.next_stop_id,
    distance_km: distanceKm,
    current_latitude: bus.current_latitude || 0,
    current_longitude: bus.current_longitude || 0,
    on_route: bus.on_route,
    updated_at: bus.updated_at,
  }
}

export const BusTrackingContext = createContext<Nullable<ContextType>>(null)

export const BusTrackingProvider: React.FC<ChildrenProps> = ({ children }) => {
  const { authenticated, location } = useAuth()

  const [buses, setBuses] = useState<NearbyBus[]>([])
  const locationRef = useRef(location?.coords)

  const { data: initialBuses = [] } = useQuery({
    queryKey: ["buses"],
    queryFn: () =>
      getNearbyBuses({
        latitude: location?.coords.latitude || 0,
        longitude: location?.coords.longitude || 0,
        onlyOnRoute: true,
      }),
    enabled: authenticated && !!location?.coords?.latitude && !!location?.coords?.longitude,
  })

  useEffect(() => {
    locationRef.current = location?.coords
  }, [location?.coords])

  useEffect(() => {
    if (initialBuses.length) {
      setBuses(initialBuses)
    }
  }, [initialBuses])

  useEffect(() => {
    if (!authenticated) return

    const channel = supabase
      .channel("realtime:buses:position")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "buses",
        },
        (payload) => {
          const oldBus = payload.old as Bus
          const newBus = payload.new as Bus

          if (!newBus.on_route) {
            setBuses((prev) => prev.filter((bus) => bus.id !== newBus.id))
            return
          }

          const latitudeChanged = oldBus.current_latitude !== newBus.current_latitude
          const longitudeChanged = oldBus.current_longitude !== newBus.current_longitude

          if (!latitudeChanged && !longitudeChanged) return

          setBuses((prev) => {
            const exists = prev.find((bus) => bus.id === newBus.id)

            if (exists) {
              return prev.map((bus) =>
                bus.id === newBus.id ? transformBusToNearbyBus(newBus, locationRef.current) : bus,
              )
            }

            return [...prev, transformBusToNearbyBus(newBus, locationRef.current)]
          })
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [authenticated])

  const memorizedValue = useMemo(() => ({ buses, location }), [buses, location])

  return <BusTrackingContext.Provider value={memorizedValue}>{children}</BusTrackingContext.Provider>
}
