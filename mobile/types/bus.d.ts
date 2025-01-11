import { LatLng } from "react-native-maps";
import { Review } from "./review";
import { Route } from "./route";

export type Bus = {
  id: string;
  name: string;
  schedule: string[];
  seats: number;
  position: LatLng;
  onRoute: boolean;
  routes: Route[];
  reviews: Review[];
};
