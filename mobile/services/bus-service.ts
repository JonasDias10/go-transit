import { supabase } from "@/lib/supabase"
import { Nullable } from "@/types/app"
import { CursorPaginationResponse } from "@/types/auth"
import { Bus, BusInput, MoveBusInput, SeatsInput } from "@/types/buses"
import { NearbyBus } from "@/types/nearby"
import { RouteStop } from "@/types/stops"
import { DEFAULT_RADIUS_KM } from "@/utils/location-utils"

export const saveBus = async (input: BusInput): Promise<Bus> => {
  try {
    if (input.id) {
      const { data: busData, error: busError } = await supabase
        .from("buses")
        .update({
          name: input.name,
          seats: input.seats,
          license_plate: input.license_plate,
        })
        .eq("id", input.id)
        .select()
        .maybeSingle()

      if (busError || !busData) throw busError || new Error("Failed to update bus")

      return busData
    }

    const { data: busData, error: busError } = await supabase
      .from("buses")
      .insert({
        name: input.name,
        seats: input.seats,
        license_plate: input.license_plate,
      })
      .select()
      .maybeSingle()

    if (busError || !busData) throw busError || new Error("Failed to create bus")

    return busData
  } catch (error) {
    throw error
  }
}

export const deleteBus = async (busId: string): Promise<void> => {
  try {
    const { error: busError } = await supabase.from("buses").delete().eq("id", busId)

    if (busError) throw busError
  } catch (error) {
    throw error
  }
}

type GetBusesParams = {
  search?: string
  limit?: number
  nextCursor?: Nullable<string>
  onRoute?: boolean
}

export const getBuses = async ({
  search,
  limit = 20,
  nextCursor,
  onRoute,
}: GetBusesParams): Promise<CursorPaginationResponse<Bus, string>> => {
  try {
    let query = supabase.from("buses").select("*").order("id", { ascending: true }).limit(limit)

    if (search) {
      query = query.or(`name.ilike.%${search}%,license_plate.ilike.%${search}%`)
    }

    if (onRoute === true) {
      query = query.eq("on_route", onRoute)
    }

    if (nextCursor) {
      query = query.gt("id", nextCursor)
    }

    const { data: busesData, error: busesError } = await query

    if (busesError) throw busesError

    const hasNext = busesData && busesData.length > 0 && busesData.length === limit

    const newNextCursor = hasNext && busesData ? busesData[busesData.length - 1].id : null

    return {
      data: busesData || [],
      nextCursor: newNextCursor,
    }
  } catch (error) {
    console.log("Error fetching buses:", error)

    return {
      data: [],
      nextCursor: null,
    }
  }
}

export const moveBus = async ({
  busId,
  currentPosition,
  etaToNextStopInSeconds,
  nextStopId,
  routeId,
}: MoveBusInput): Promise<string> => {
  try {
    const { data: busData, error: busError } = await supabase
      .from("buses")
      .update({
        current_latitude: currentPosition.latitude,
        current_longitude: currentPosition.longitude,
        eta_to_next_stop_in_seconds: Math.round(etaToNextStopInSeconds),
        next_stop_id: nextStopId,
        on_route: true,
        operating_route_id: routeId,
      })
      .eq("id", busId)
      .select("updated_at")
      .single()

    if (busError) throw busError

    return busData.updated_at
  } catch (error) {
    throw error
  }
}

export const stopBus = async (busId: string): Promise<void> => {
  try {
    const { error: busError } = await supabase
      .from("buses")
      .update({
        on_route: false,
        current_latitude: null,
        current_longitude: null,
        next_stop_id: null,
        eta_to_next_stop_in_seconds: 0,
        operating_route_id: null,
        taken_seats: 0,
      })
      .eq("id", busId)

    if (busError) throw busError
  } catch (error) {
    throw error
  }
}

export const getStopsByBusId = async (busId: string): Promise<RouteStop[]> => {
  try {
    const { data: busStopsData, error: busStopsError } = await supabase.rpc("get_stops_by_bus_id", {
      p_bus_id: busId,
    })

    if (busStopsError) throw busStopsError

    return busStopsData || []
  } catch (error) {
    console.error("Error fetching stops for bus:", error)
    return []
  }
}

type GetNearbyBusesParams = {
  latitude: number
  longitude: number
  radiusInKm?: number
  onlyOnRoute?: boolean
}

export const getNearbyBuses = async ({
  latitude,
  longitude,
  radiusInKm = DEFAULT_RADIUS_KM,
  onlyOnRoute = true,
}: GetNearbyBusesParams): Promise<NearbyBus[]> => {
  try {
    const { data: nearbyBuses, error: fetchError } = await supabase.rpc("get_nearby_buses", {
      user_lat: latitude,
      user_lon: longitude,
      radius_km: radiusInKm,
      only_on_route: onlyOnRoute,
    })

    if (fetchError) throw fetchError

    return nearbyBuses || []
  } catch (error) {
    console.error("Error fetching nearby buses:", error)
    return []
  }
}

export const updateTakenSeats = async (input: SeatsInput): Promise<void> => {
  try {
    const { error: updateError } = await supabase
      .from("buses")
      .update({ taken_seats: input.taken_seats })
      .eq("id", input.busId)

    if (updateError) throw updateError
  } catch (error) {
    console.error("Error updating taken seats:", error)
    throw error
  }
}
