import { useAuth } from "@/auth/use-auth"
import { AdminHome, DriverHome, UserHome } from "@/components/home"
import { Loading } from "@/components/ui/loading"
import { Redirect } from "expo-router"

export default function HomeScreen() {
  const { loading, isAdmin, isDriver, authenticated } = useAuth()

  if (loading) return <Loading />

  if (!authenticated) return <Redirect href="/(auth)/sign-in" />

  if (isAdmin) return <AdminHome />

  if (isDriver) return <DriverHome />

  return <UserHome />
}
