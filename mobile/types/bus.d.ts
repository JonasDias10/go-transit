import { Stop } from "./stop";
import { Review } from "./review";
import { LatLng } from "react-native-maps";

export type Bus = {
  id: string;
  name: string;
  schedule: string[];
  stops: Stop[];
  seats: number;
  reviews: Review[];
  position: LatLng;
  onRoute: boolean;
};
