import { Bus } from "./bus";

export type Stop = {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  buses: Bus[];
};
