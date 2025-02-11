import { LatLng } from "react-native-maps";

/**
 * Calculates the distance between two coordinates in meters.
 * @param loc1 The first coordinate with latitude and longitude.
 * @param loc2 The second coordinate with latitude and longitude.
 * @returns The distance between the two coordinates in meters.
 */
export const getDistanceFromLatLonInMeters = (loc1: LatLng, loc2: LatLng): number => {
  const toRad = (value: number) => (value * Math.PI) / 180;

  const R = 6371e3; // Radius of the earth in meters
  const dLat = toRad(loc2.latitude - loc1.latitude);
  const dLon = toRad(loc2.longitude - loc1.longitude);

  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(loc1.latitude)) * Math.cos(toRad(loc2.latitude)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
};

export const PROXIMITY_THRESHOLD_METERS = 80;
