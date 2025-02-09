import { Bus } from "./bus";

export type Role = "user" | "driver" | "admin";

export type UserType = {
  id: string;
  name: string;
  email: string;
  role: Role;
  driverLicense: string;
  blocked: boolean;
  buses?: Bus[];
};
