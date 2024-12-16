import { Loading } from "@/components/Loading";
import { UserHomeScreen, AdminHomeScreen } from "@/screens";
import { useAuth } from "@/hooks/useAuth";

export default function HomeScreen() {
  const { loading, isAdmin } = useAuth();

  if (loading) {
    return <Loading />;
  }

  return isAdmin ? <AdminHomeScreen /> : <UserHomeScreen />;
}
