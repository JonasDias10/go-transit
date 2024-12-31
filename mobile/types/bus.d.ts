import { Stop } from "./stop";

export type Bus = {
  id: string;
  name: string;
  schedule: string[];
  stops: Stop[];
  seats: number;
};
