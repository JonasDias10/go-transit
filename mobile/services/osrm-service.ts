import { LatLng } from "@/types/latLng"
import { RouteResponse } from "@/types/osm"
import { haversineDistanceKm } from "@/utils/location-utils"
import { getCachedRoute, setCachedRoute } from "./route-cache-service"

type Params = {
  begin: LatLng
  end: LatLng
  profile?: "car" | "bike" | "foot"
}

const Souce = { OSRM: "osrm", CACHE: "cache", ESTIMATE: "estimate" } as const

export type RouteSource = (typeof Souce)[keyof typeof Souce]

export type RouteResponseWithSource = RouteResponse & { source: RouteSource }

const BASE_URL = "https://router.project-osrm.org/route/v1"

const SPEEDS_KMH: Record<string, number> = { car: 50, bike: 15, foot: 5 }

const straightLineEstimate = (begin: LatLng, end: LatLng, profile: string): RouteResponse => {
  const distanceKm = haversineDistanceKm(begin, end)

  const speedKmh = SPEEDS_KMH[profile] ?? SPEEDS_KMH.car
  const durationInSeconds = Math.round((distanceKm / speedKmh) * 3600)

  return { route: [begin, end], durationInSeconds }
}

const straightDurationInSeconds = (begin: LatLng, end: LatLng, profile: string): number => {
  const distanceKm = haversineDistanceKm(begin, end)

  const speedKmh = SPEEDS_KMH[profile] ?? SPEEDS_KMH.car

  return Math.round((distanceKm / speedKmh) * 3600)
}

export const fetchOSRMRoute = async ({ begin, end, profile = "car" }: Params): Promise<RouteResponseWithSource> => {
  try {
    const res = await fetch(
      `${BASE_URL}/${profile}/${begin.longitude},${begin.latitude};${end.longitude},${end.latitude}?steps=true&geometries=geojson`,
    )

    if (!res.ok) throw new Error("OSRM request failed")

    const data = await res.json()

    const durationInSeconds = data.routes?.[0]?.duration || straightDurationInSeconds(begin, end, profile)
    const coordinates: number[][] = data.routes?.[0]?.geometry?.coordinates ?? []

    const route: LatLng[] = coordinates.map((item) => ({
      latitude: item[1],
      longitude: item[0],
    }))

    const routeResponse: RouteResponse = { route, durationInSeconds }

    await setCachedRoute({ begin, end, profile, data: routeResponse })

    return { ...routeResponse, source: Souce.OSRM }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"

    console.warn(`OSRM request failed: ${message}`)

    const cached = await getCachedRoute({ begin, end, profile })

    if (cached) return { ...cached, source: Souce.CACHE }

    console.warn("No cache found, falling back to straight-line estimate")

    return { ...straightLineEstimate(begin, end, profile), source: Souce.ESTIMATE }
  }
}
