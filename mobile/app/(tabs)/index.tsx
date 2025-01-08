import { Loading } from "@/components/Loading";
import { useAuth } from "@/hooks/useAuth";
import { AdminHomeScreen, UserHomeScreen } from "@/screens";

export default function HomeScreen() {
  const { loading, isAdmin } = useAuth();

  if (loading) {
    return <Loading />;
  }

  return isAdmin ? <AdminHomeScreen /> : <UserHomeScreen />;
}
