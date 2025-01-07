import { Bus } from "./bus";
import { Review } from "./review";
import { Stop } from "./stop";

export type Route = {
  id: string;
  name: string;
  reviews: Review[];
  stops: Stop[];
  buses: Bus[];
};
