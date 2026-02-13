export const ROLES = {
  ADMIN: "ADMIN",
  USER: "USER",
  DRIVER: "DRIVER",
} as const

export type RoleType = (typeof ROLES)[keyof typeof ROLES]

export const rolesLabels: Record<RoleType, string> = {
  ADMIN: "Admin",
  USER: "Usuário",
  DRIVER: "Motorista",
}

export const rolesOptions = Object.entries(rolesLabels).map(([value, label]) => ({
  value,
  label,
}))
