import { Bus } from "./bus";

export type Role = "user" | "driver" | "admin";

export enum UserRole {
  USER = "user",
  DRIVER = "driver",
  ADMIN = "admin",
}

export type TourGuide = {
  userHomeTour: boolean;
  driverHomeTour: boolean;
  adminHomeTour: boolean;
};

export type UserType = {
  id: string;
  name: string;
  email: string;
  role: Role;
  driverLicense: string;
  blocked: boolean;
  buses?: Bus[];
  tourGuide?: TourGuide;
};
