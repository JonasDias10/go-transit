import { Route } from "./route";

export type Stop = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  routes: Route[];
  orderInRoute: number;
};
