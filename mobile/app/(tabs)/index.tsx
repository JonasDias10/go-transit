import { Loading } from "@/components/Loading";
import { useAuth } from "@/hooks/useAuth";
import { AdminHomeScreen, DriverHomeScreen, UserHomeScreen } from "@/screens";

export default function HomeScreen() {
  const { loading, isAdmin, isDriver } = useAuth();

  if (loading) return <Loading />;

  if (isAdmin) return <AdminHomeScreen />;

  if (isDriver) return <DriverHomeScreen />;

  return <UserHomeScreen />;
}
