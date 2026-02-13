import { LatLng } from "@/types/latLng"

type Params = {
  loc1: LatLng
  loc2: LatLng
}

export const EARTH_RADIUS_KM = 6371

/**
 * Calculates the great-circle distance between two geographic coordinates
 * using the Haversine formula.
 *
 * The result represents the shortest distance over the Earth's surface
 * (as-the-crow-flies), assuming the Earth is a sphere.
 *
 * ⚠️ Important notes:
 * - Input coordinates must be in decimal degrees.
 * - The returned value is in kilometers.
 * - This function is deterministic and has no side effects,
 *   making it safe for realtime updates and frequent recalculations.
 *
 * Common use cases in the app:
 * - Calculating the distance between the user and nearby buses or stops
 * - Updating distances in realtime without extra RPC calls
 * - Filtering entities based on proximity radius
 */
export const getDistanceFromLatLonInKm = ({ loc1, loc2 }: Params): number => {
  const degreesToRadians = (degrees: number) => (degrees * Math.PI) / 180

  const deltaLatitude = degreesToRadians(loc2.latitude - loc1.latitude)
  const deltaLongitude = degreesToRadians(loc2.longitude - loc1.longitude)

  const lat1InRadians = degreesToRadians(loc1.latitude)
  const lat2InRadians = degreesToRadians(loc2.latitude)

  const haversine =
    Math.sin(deltaLatitude / 2) ** 2 +
    Math.cos(lat1InRadians) * Math.cos(lat2InRadians) * Math.sin(deltaLongitude / 2) ** 2

  const centralAngle = 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))

  return EARTH_RADIUS_KM * centralAngle
}

// Defines the maximum distance (in kilometers) to consider a bus "close" to a stop (0.2 km = 200 meters)
export const LOCATION_PROXIMITY_BOUNDARY_KM = 0.2

// Defines the default radius (in kilometers) for searching nearby buses or stops when the user opens the app (50 km is a reasonable default for urban areas)
export const DEFAULT_RADIUS_KM = 50
