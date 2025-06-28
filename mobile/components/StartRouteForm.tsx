import { useTheme } from "@/hooks/useTheme";
import { Bus } from "@/types/bus";
import { Route } from "@/types/route";
import { MaterialIcons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { FlatList, View } from "react-native";
import { Button, List, Text, TextInput } from "react-native-paper";

type Props = {
  routes: Route[];
  buses: Bus[];
  onStartRoute: (route: Route, bus: Bus) => void;
};

export function StartRouteForm({ routes, buses, onStartRoute }: Props) {
  const { theme } = useTheme();

  const [search, setSearch] = useState("");
  const [step, setStep] = useState(1);
  const [route, setRoute] = useState<Route>();

  const handleSelectRoute = (route: Route) => {
    setRoute(route);
    setStep(2);
  };

  const filterRoutes = useMemo(() => {
    if (!search || step !== 1) return routes;

    return routes.filter((route) => route.name.toLowerCase().includes(search.toLowerCase()));
  }, [search, step, routes]);

  const filterBuses = useMemo(() => {
    const routeBuses = new Set(route?.buses.map(({ id }) => id) || []);

    const availableBusesOnRoute = buses.filter((bus) => routeBuses.has(bus.id) && !bus.onRoute);

    if (!search || step !== 2) return availableBusesOnRoute;

    return availableBusesOnRoute.filter((bus) => bus.name.toLowerCase().includes(search.toLowerCase()));
  }, [route?.buses, buses, search, step]);

  const getBeginRoute = (route: Route) => {
    const firstStop = route.stops.find(({ orderInRoute }) => orderInRoute === 0);

    return firstStop ? firstStop.name : "[Sem Início]";
  };

  const getEndRoute = (route: Route) => {
    const lastStop = route.stops.find(({ orderInRoute }) => orderInRoute === route.stops.length - 1);

    return lastStop ? lastStop.name : "[Sem Fim]";
  };

  const firstStep = (
    <FlatList
      style={{ marginTop: 5, maxHeight: 200 }}
      data={filterRoutes}
      renderItem={({ item }) => (
        <List.Item
          title={item.name}
          description={`Início em ${getBeginRoute(item)} - Fim em ${getEndRoute(item)}`}
          onPress={() => handleSelectRoute(item)}
          style={{ marginBottom: 5, borderRadius: 4, backgroundColor: theme.colors.background, padding: 4 }}
          right={() => <MaterialIcons name="keyboard-arrow-right" size={24} color={theme.colors.primary} />}
        />
      )}
      keyExtractor={(item) => item.id}
    />
  );

  const secondStep = (
    <FlatList
      style={{ marginTop: 5, maxHeight: 200 }}
      data={filterBuses}
      ListHeaderComponent={
        <View style={{ marginVertical: 4 }}>
          <Button mode="contained" style={{ borderRadius: 4, marginBottom: 10 }} onPress={() => setStep(1)}>
            Voltar
          </Button>
        </View>
      }
      renderItem={({ item }) => (
        <List.Item
          title={item.name}
          description={`Placa: ${item.licensePlate}`}
          onPress={() => onStartRoute(route!, item)}
          style={{ marginBottom: 5, borderRadius: 4, backgroundColor: theme.colors.background, padding: 4 }}
          right={() => <MaterialIcons name="keyboard-arrow-right" size={24} color={theme.colors.primary} />}
        />
      )}
      keyExtractor={(item) => item.id}
    />
  );

  const title = step === 1 ? "Escolha a Rota" : "Escolha o Ônibus";

  return (
    <View style={{ padding: 10 }}>
      <Text variant="titleLarge">{title}</Text>

      <TextInput
        mode="outlined"
        label={`Buscar ${step === 1 ? "rotas" : "ônibus"}`}
        value={search}
        onChangeText={setSearch}
        style={{ marginBottom: 15 }}
      />

      {step === 1 && firstStep}
      {step === 2 && secondStep}
    </View>
  );
}
