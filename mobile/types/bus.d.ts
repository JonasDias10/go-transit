import { LatLng } from "./latLng";
import { Review } from "./review";
import { Route } from "./route";

export type Bus = {
  id: string;
  name: string;
  schedule: string[];
  seats: number;
  takenSeats: number;
  licensePlate: string;
  currentPosition: LatLng;
  nextStopId: string | null;
  etaToNextStopInSeconds: number;
  onRoute: boolean;
  routes: Route[];
  reviews: Review[];
};
