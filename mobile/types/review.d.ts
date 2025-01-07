import { Bus } from "./bus";
import { Route } from "./route";

export type Review = {
  id: string;
  userId: string;
  username: string;
  rating: number; // From 1 to 5: 1 = Worst, 5 = Best
  comment: string; // Optional, maximum 100 characters
  createdAt: Date;
  routeId: string;
};
