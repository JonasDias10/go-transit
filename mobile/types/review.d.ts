import { Bus } from "./bus";
import { Route } from "./route";

export type Review = {
  id: string;
  userId: string;
  username: string;
  rating: number; // 1 to 5
  comment: string; // max 100 characters
  createdAt: Date;
  busId: string;
};
