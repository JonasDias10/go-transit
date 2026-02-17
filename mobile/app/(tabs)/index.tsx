import { useAuth } from "@/auth/use-auth"
import { AdminHome, DriverHome, UserHome } from "@/components/home"

export default function HomeScreen() {
  const { isAdmin, isDriver } = useAuth()

  if (isAdmin) return <AdminHome />

  if (isDriver) return <DriverHome />

  return <UserHome />
}
