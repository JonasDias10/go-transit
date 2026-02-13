import { supabase } from "@/lib/supabase"
import { Nullable } from "@/types/app"
import { CursorPaginationResponse } from "@/types/auth"
import { BusWithSchedules } from "@/types/buses"
import { NearbyStop } from "@/types/nearby"
import { Stop, StopInput } from "@/types/stops"
import { DEFAULT_RADIUS_KM } from "@/utils/location-utils"

export const saveStop = async (input: StopInput): Promise<Stop> => {
  try {
    if (input.id) {
      const { data: updatedStopData, error: updateError } = await supabase
        .from("stops")
        .update({
          name: input.name,
          latitude: input.latitude,
          longitude: input.longitude,
        })
        .eq("id", input.id)
        .select()
        .maybeSingle()

      if (updateError) throw updateError

      return updatedStopData
    }

    const { data: newStopData, error: insertError } = await supabase
      .from("stops")
      .insert({
        name: input.name,
        latitude: input.latitude,
        longitude: input.longitude,
      })
      .select()
      .maybeSingle()

    if (insertError) throw insertError
    if (!newStopData) throw new Error("Failed to create stop")

    return newStopData
  } catch (error) {
    throw error
  }
}

export const deleteStop = async (stopId: string): Promise<void> => {
  try {
    const { error: deletionError } = await supabase.from("stops").delete().eq("id", stopId)

    if (deletionError) throw deletionError
  } catch (error) {
    throw error
  }
}

type GetStopsParams = {
  search?: string
  limit?: number
  nextCursor?: Nullable<string>
}

export const getStops = async ({
  search,
  limit,
  nextCursor,
}: GetStopsParams): Promise<CursorPaginationResponse<Stop, string>> => {
  try {
    let query = supabase.from("stops").select("*").order("id", { ascending: true })

    if (limit !== undefined) {
      query = query.limit(limit)
    }

    if (search) {
      query = query.ilike("name", `%${search}%`)
    }

    if (nextCursor) {
      query = query.gt("id", nextCursor)
    }

    const { data: stopsData, error: stopsError } = await query

    if (stopsError) throw stopsError

    const hasNext = stopsData && stopsData.length > 0 && stopsData.length === limit

    const newNextCursor = hasNext && stopsData ? stopsData[stopsData.length - 1].id : null

    return {
      data: stopsData || [],
      nextCursor: newNextCursor,
    }
  } catch (error) {
    console.error("Error fetching stops:", error)

    return {
      data: [],
      nextCursor: null,
    }
  }
}

export const getBusesByStopId = async (stopId: string): Promise<BusWithSchedules[]> => {
  try {
    const { data: busesData, error: fetchError } = await supabase.rpc("get_buses_by_stop_id", {
      p_stop_id: stopId,
    })

    if (fetchError) throw fetchError

    if (busesData?.length === 0) return []

    return busesData || []
  } catch (error) {
    console.error("Error fetching buses for stop:", error)
    return []
  }
}

type GetNearbyStopsParams = {
  latitude: number
  longitude: number
  radiusInKm?: number
}

export const getNearbyStops = async ({
  latitude,
  longitude,
  radiusInKm = DEFAULT_RADIUS_KM,
}: GetNearbyStopsParams): Promise<NearbyStop[]> => {
  try {
    const { data: nearbyStops, error: fetchError } = await supabase.rpc("get_nearby_stops", {
      user_lat: latitude,
      user_lon: longitude,
      radius_km: radiusInKm,
    })

    if (fetchError) throw fetchError

    return nearbyStops || []
  } catch (error) {
    console.error("Error fetching nearby stops:", error)
    return []
  }
}
