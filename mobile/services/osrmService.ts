import { LatLng } from "@/types/latLng";

type Params = {
  begin: LatLng;
  end: LatLng;
  profile?: "car" | "bike" | "foot";
};

export type RouteResponse = {
  durationInSeconds: number;
  route: LatLng[];
};

const BASE_URL = "https://router.project-osrm.org/route/v1";

export const fetchOSRMRoute = async ({ begin, end, profile = "car" }: Params): Promise<RouteResponse> => {
  try {
    const res = await fetch(
      `${BASE_URL}/${profile}/${begin.longitude},${begin.latitude};${end.longitude},${end.latitude}?steps=true&geometries=geojson`,
    );

    if (!res.ok) {
      return { route: [], durationInSeconds: 0 };
    }

    const data = await res.json();

    const durationInSeconds = data.routes[0].duration;
    const coordinates: number[][] = data.routes[0].geometry.coordinates;

    const route: LatLng[] = coordinates.map((item) => {
      return {
        latitude: item[1],
        longitude: item[0],
      };
    });

    return { route, durationInSeconds };
  } catch (error) {
    console.error("Error fetching the route: ", error);

    return { route: [], durationInSeconds: 0 };
  }
};

export const fetchOSRMRouteFromManyPoints = async (points: LatLng[]): Promise<LatLng[]> => {
  const coords = points.map(({ latitude, longitude }) => `${longitude},${latitude}`).join(";");

  const url = `${BASE_URL}/driving/${coords}?overview=full&geometries=geojson`;

  const res = await fetch(url);

  if (!res.ok) {
    return [];
  }

  const data = await res.json();

  const coordsRoute: [number, number][] = data.routes[0].geometry.coordinates;

  const routeLatLng: LatLng[] = coordsRoute.map(([longitude, latitude]) => ({ latitude, longitude }));

  return routeLatLng;
};
