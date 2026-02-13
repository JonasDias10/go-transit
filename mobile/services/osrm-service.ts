import { LatLng } from "@/types/latLng"
import { RouteResponse } from "@/types/osm"

type Params = {
  begin: LatLng
  end: LatLng
  profile?: "car" | "bike" | "foot"
}

const BASE_URL = "https://router.project-osrm.org/route/v1"

export const fetchOSRMRoute = async ({ begin, end, profile = "car" }: Params): Promise<RouteResponse> => {
  try {
    const res = await fetch(
      `${BASE_URL}/${profile}/${begin.longitude},${begin.latitude};${end.longitude},${end.latitude}?steps=true&geometries=geojson`,
    )

    if (!res.ok) {
      return { route: [], durationInSeconds: 0 }
    }

    const data = await res.json()

    const durationInSeconds = data.routes?.[0]?.duration ?? 0
    const coordinates: number[][] = data.routes?.[0]?.geometry?.coordinates ?? []

    const route: LatLng[] = coordinates.map((item) => {
      return {
        latitude: item[1],
        longitude: item[0],
      }
    })

    return { route, durationInSeconds }
  } catch (error) {
    console.error("Error fetching the route: ", error)

    return { route: [], durationInSeconds: 0 }
  }
}
