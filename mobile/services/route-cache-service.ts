import { LatLng } from "@/types/latLng"
import { RouteResponse } from "@/types/osm"
import AsyncStorage from "@react-native-async-storage/async-storage"

const CACHE_PREFIX = "@go-transit:route_cache:"

const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000 // 7 days
const COORD_PRECISION = 3 // ~100m precision

type CacheEntry = {
  data: RouteResponse
  savedAt: number
}

const round = (n: number) => n.toFixed(COORD_PRECISION)

const buildCacheKey = (begin: LatLng, end: LatLng, profile: string): string =>
  `${CACHE_PREFIX}${profile}:${round(begin.latitude)},${round(begin.longitude)};${round(end.latitude)},${round(end.longitude)}`

type GetCacheParams = {
  begin: LatLng
  end: LatLng
  profile: string
}

export const getCachedRoute = async ({ begin, end, profile }: GetCacheParams): Promise<RouteResponse | null> => {
  try {
    const key = buildCacheKey(begin, end, profile)

    const raw = await AsyncStorage.getItem(key)

    if (!raw) return null

    const entry: CacheEntry = JSON.parse(raw)

    if (Date.now() - entry.savedAt > CACHE_TTL_MS) {
      await AsyncStorage.removeItem(key)
      return null
    }

    return entry.data
  } catch {
    return null
  }
}

type SetCacheParams = {
  begin: LatLng
  end: LatLng
  profile: string
  data: RouteResponse
}

export const setCachedRoute = async ({ begin, end, profile, data }: SetCacheParams): Promise<void> => {
  try {
    const key = buildCacheKey(begin, end, profile)

    const entry: CacheEntry = { data, savedAt: Date.now() }

    await AsyncStorage.setItem(key, JSON.stringify(entry))
  } catch {
    console.warn("Failed to cache route.")
  }
}
