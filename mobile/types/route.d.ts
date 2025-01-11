import { Bus } from "./bus";
import { Stop } from "./stop";

export type Route = {
  id: string;
  name: string;
  stops: Stop[];
  buses: Bus[];
};
