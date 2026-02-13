import { supabase } from "@/lib/supabase"
import { Nullable } from "@/types/app"
import { CursorPaginationResponse } from "@/types/auth"
import { Bus } from "@/types/buses"
import { Route, RouteInput, RouteSchedule, RouteWithRelations, RouteWithStartEnd } from "@/types/routes"
import { RouteStop } from "@/types/stops"

export const saveRoute = async (input: RouteInput): Promise<void> => {
  try {
    const { error: saveError } = await supabase.rpc("save_route_with_relations", {
      p_route_id: input.id ?? null,
      p_name: input.name,
      p_stops: input.stops ?? [],
      p_buses: input.buses?.map((busId) => ({ bus_id: busId })) ?? [],
      p_schedules: input.schedules ?? [],
    })

    if (saveError) throw saveError
  } catch (error) {
    console.error("Error saving route:", error)
    throw error
  }
}

export const deleteRoute = async (routeId: string): Promise<void> => {
  try {
    const { error: deleteError } = await supabase.from("routes").delete().eq("id", routeId)

    if (deleteError) throw deleteError
  } catch (error) {
    throw error
  }
}

type GetRoutesParams = {
  search?: string
  limit?: number
  nextCursor?: Nullable<string>
}

export const getRoutes = async ({
  search,
  limit = 20,
  nextCursor,
}: GetRoutesParams): Promise<CursorPaginationResponse<Route, string>> => {
  try {
    let query = supabase.from("routes").select("*").order("id", { ascending: true }).limit(limit)

    if (search) {
      query = query.ilike("name", `%${search}%`)
    }

    if (nextCursor) {
      query = query.gt("id", nextCursor)
    }

    const { data: routesData, error: routesError } = await query

    if (routesError) throw routesError

    const hasNext = routesData && routesData.length > 0 && routesData.length === limit

    const newNextCursor = hasNext && routesData ? routesData[routesData.length - 1].id : null

    return {
      data: routesData || [],
      nextCursor: newNextCursor,
    }
  } catch (error) {
    console.error("Error fetching routes:", error)

    return {
      data: [],
      nextCursor: null,
    }
  }
}

export const getRouteById = async (routeId: string): Promise<Nullable<RouteWithRelations>> => {
  try {
    const { data: routeData, error: routeError } = await supabase
      .from("routes")
      .select(
        `
        id,
        name,
        route_stops (
          order_in_route,
          stops (
            id,
            name
          )
        ),
        bus_routes (
          buses (
            id,
            name
          )
        ),
        schedules: bus_stop_times (
          id,
          bus_id,
          stop_id,
          scheduled_time
        )
      `,
      )
      .eq("id", routeId)
      .maybeSingle()

    if (routeError || !routeData) return null

    const stops = routeData.route_stops
      ? (routeData.route_stops.map((rs: any) => ({
          id: rs.stops.id,
          name: rs.stops.name,
          order_in_route: rs.order_in_route,
        })) as RouteStop[])
      : []

    const buses = routeData.bus_routes
      ? (routeData.bus_routes.map((br: any) => ({
          id: br.buses.id,
          name: br.buses.name,
        })) as Bus[])
      : []

    const schedules = routeData.schedules
      ? (routeData.schedules.map((s: any) => ({
          id: s.id,
          bus_id: s.bus_id,
          stop_id: s.stop_id,
          scheduled_time: s.scheduled_time,
        })) as RouteSchedule[])
      : []

    return {
      id: routeData.id,
      name: routeData.name,
      stops,
      buses,
      schedules,
    }
  } catch (error) {
    console.error("Error fetching route by id:", error)
    return null
  }
}

export const getRoutesWithStartAndEnd = async ({
  search,
  limit = 20,
  nextCursor,
}: GetRoutesParams): Promise<CursorPaginationResponse<RouteWithStartEnd, string>> => {
  try {
    let query = supabase.from("routes_with_start_end").select("*").order("id", { ascending: true }).limit(limit)

    if (search) {
      query = query.ilike("name", `%${search}%`)
    }

    if (nextCursor) {
      query = query.gt("id", nextCursor)
    }

    const { data: routesData, error: routesError } = await query

    if (routesError) throw routesError

    const hasNext = routesData && routesData.length > 0 && routesData.length === limit

    const newNextCursor = hasNext && routesData ? routesData[routesData.length - 1].id : null

    return {
      data: routesData || [],
      nextCursor: newNextCursor,
    }
  } catch (error) {
    console.error("Error fetching routes:", error)

    return {
      data: [],
      nextCursor: null,
    }
  }
}

export const getRouteStops = async (routeId: string): Promise<RouteStop[]> => {
  try {
    const { data: stopsData, error: stopsError } = await supabase
      .from("route_stops")
      .select(
        `
          order_in_route,
          stops (
            id,
            name,
            latitude,
            longitude,
            created_at
          )
      `,
      )

      .eq("route_id", routeId)
      .order("order_in_route", { ascending: true })

    if (stopsError) throw stopsError

    if (!stopsData?.length) return []

    return (
      stopsData.map((rs: any) => ({
        id: rs.stops.id,
        name: rs.stops.name,
        latitude: rs.stops.latitude,
        longitude: rs.stops.longitude,
        order_in_route: rs.order_in_route,
        created_at: new Date(rs.stops.created_at),
        scheduled_times: [],
      })) || []
    )
  } catch (error) {
    console.error("Error fetching route stops:", error)
    return []
  }
}
