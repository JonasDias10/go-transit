export type Role = "user" | "driver" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  driverLicense: string;
  isDriver: boolean;
};
