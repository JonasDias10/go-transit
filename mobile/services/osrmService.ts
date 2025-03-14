import { LatLng } from "@/types/latLng";

type Params = {
  begin: LatLng;
  end: LatLng;
};

const BASE_URL = "https://router.project-osrm.org/route/v1/driving";

export const fetchOSRMRoute = async ({ begin, end }: Params): Promise<LatLng[]> => {
  try {
    const res = await fetch(
      `${BASE_URL}/${begin.longitude},${begin.latitude};${end.longitude},${end.latitude}?steps=true&geometries=geojson`,
    );

    const data = await res.json();

    const route: LatLng[] = data.routes[0].geometry.coordinates.map((item: number[]) => {
      return {
        latitude: item[1],
        longitude: item[0],
      };
    });

    return route;
  } catch (error) {
    console.error("Error fetching the route: ", JSON.stringify(error));
    return [];
  }
};
