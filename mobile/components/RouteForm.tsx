import { useEffect, useMemo, useState } from "react";
import * as Yup from "yup";
import { useFieldArray, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { FlatList, ScrollView, View } from "react-native";
import { CustomFormField } from "@/components/CustomFormField";
import { Button, IconButton, ProgressBar, Text, Checkbox, SegmentedButtons, TextInput } from "react-native-paper";
import { ROUTE_SAVED_SUCCESS, ROUTE_SAVED_ERROR } from "@/utils/messages";
import { getAllStops } from "@/services/stopService";
import { Stop } from "@/types/stop";

import Toast from "react-native-toast-message";
import { Route } from "@/types/route";
import { addRoute, updateRoute } from "@/services/routeService";
import { Bus } from "@/types/bus";
import { getAllBuses } from "@/services/busService";

type IdType = {
  id: string;
};

type Inputs = {
  name: string;
  stops: string[];
  buses: string[];
};

const RouteSchema = Yup.object().shape({
  name: Yup.string().max(100, "Máximo de 100 caracteres").required("Campo obrigatório"),
  stops: Yup.array().min(2, "Selecione pelo menos duas paradas").required("O campo de paradas é obrigatório"),
  buses: Yup.array().min(1, "Selecione pelo menos um veículo").required("O campo de veículos é obrigatório"),
});

type Props = {
  route?: Route;
  onCloseForm: () => void;
};

export function RouteForm({ route, onCloseForm }: Props) {
  const [step, setStep] = useState("begin");

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);

  const [stops, setStops] = useState<Stop[]>([]);
  const [loadingStops, setLoadingStops] = useState(false);

  const [loadingBuses, setLoadingBuses] = useState(false);
  const [buses, setBuses] = useState<Bus[]>([]);

  useEffect(() => {
    setLoadingStops(true);

    getAllStops()
      .then((data) => setStops(data))
      .catch((err) => console.error(err))
      .finally(() => setLoadingStops(false));
  }, []);

  useEffect(() => {
    setLoadingBuses(true);

    getAllBuses()
      .then((data) => setBuses(data))
      .catch((err) => console.error(err))
      .finally(() => setLoadingBuses(false));
  }, []);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    getValues,
    trigger,
  } = useForm<Inputs>({
    resolver: yupResolver(RouteSchema),
    defaultValues: {
      name: route?.name || "",
      stops: (route?.stops?.map(({ id }) => id) as string[]) || ([] as string[]),
      buses: (route?.buses?.map(({ id }) => id) as string[]) || ([] as string[]),
    },
    mode: "onChange",
  });

  const handleCheckboxStopsChange = (stopId: string) => {
    const selectedStops = getValues("stops");

    const updatedStops = selectedStops.includes(stopId)
      ? selectedStops.filter((id) => id !== stopId)
      : [...selectedStops, stopId];

    setValue("stops", updatedStops);
    trigger("stops");
  };

  const handleCheckboxBusesChange = (busId: string) => {
    const selectedBuses = getValues("buses");

    const updatedBuses = selectedBuses.includes(busId)
      ? selectedBuses.filter((id) => id !== busId)
      : [...selectedBuses, busId];

    setValue("buses", updatedBuses);
    trigger("buses");
  };

  const onSubmit = async (data: Inputs) => {
    const { name, stops, buses } = data;

    const selectedStops = stops.map((id) => ({ id }) as Stop);
    const selectedBuses = buses.map((id) => ({ id }) as Bus);

    console.log({
      name,
      stops: selectedStops,
      buses: selectedBuses,
    });

    try {
      setLoading(true);

      if (route) {
        await updateRoute(route.id, {
          ...route,
          name,
          stops: selectedStops,
          buses: selectedBuses,
        });
      } else {
        await addRoute({
          name,
          stops: selectedStops,
          buses: selectedBuses,
        });
      }

      Toast.show({
        type: "success",
        text1: ROUTE_SAVED_SUCCESS,
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: ROUTE_SAVED_ERROR,
      });

      console.error(error);
    } finally {
      setLoading(false);
      onCloseForm();
    }
  };

  const renderFirstStep = (
    <View>
      <CustomFormField name="name" control={control} label="Nome" error={errors.name?.message} />
    </View>
  );

  const filterStops = useMemo(() => {
    if (!search) return stops;

    return stops.filter((stop) => stop.name.toLowerCase().includes(search.toLowerCase()));
  }, [search, stops]);

  const filterBuses = useMemo(() => {
    if (!search) return buses;

    return buses.filter((bus) => bus.name.toLowerCase().includes(search.toLowerCase()));
  }, [buses, search]);

  const renderSecondStep = (
    <View>
      <TextInput
        mode="outlined"
        label="Buscar paradas"
        value={search}
        onChangeText={setSearch}
        style={{ marginBottom: 15 }}
      />

      <Text variant="titleMedium">Paradas:</Text>

      {loadingStops ? (
        <ProgressBar indeterminate style={{ marginVertical: 10 }} />
      ) : (
        <FlatList
          style={{ marginTop: 5, maxHeight: 200 }}
          data={filterStops}
          renderItem={({ item }) => (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <Text style={{ flex: 1 }}>{item.name}</Text>

              <Checkbox
                status={getValues("stops").includes(item.id) ? "checked" : "unchecked"}
                onPress={() => handleCheckboxStopsChange(item.id)}
              />
            </View>
          )}
          keyExtractor={(item) => item.id}
        />
      )}

      <Text variant="bodyMedium" style={{ marginBottom: 15, color: "red" }}>
        {errors.stops?.message}
      </Text>
    </View>
  );

  const renderThirdStep = (
    <View>
      <TextInput
        mode="outlined"
        label="Buscar ônibus"
        value={search}
        onChangeText={setSearch}
        style={{ marginBottom: 15 }}
      />

      <Text variant="titleMedium">Ônibus:</Text>

      {loadingBuses ? (
        <ProgressBar indeterminate style={{ marginVertical: 10 }} />
      ) : (
        <FlatList
          style={{ marginTop: 5, maxHeight: 200 }}
          data={filterBuses}
          renderItem={({ item }) => (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <Text style={{ flex: 1 }}>{item.name}</Text>

              <Checkbox
                status={getValues("buses").includes(item.id) ? "checked" : "unchecked"}
                onPress={() => handleCheckboxBusesChange(item.id)}
              />
            </View>
          )}
          keyExtractor={(item) => item.id}
        />
      )}

      <Text variant="bodyMedium" style={{ marginBottom: 15, color: "red" }}>
        {errors.buses?.message}
      </Text>
    </View>
  );

  return (
    <View>
      <SegmentedButtons
        value={step}
        onValueChange={setStep}
        buttons={[
          {
            value: "begin",
            label: "Início",
            icon: "bus",
          },
          {
            value: "stops",
            label: "Paradas",
            icon: "map-marker",
          },
          {
            value: "buses",
            label: "Ônibus",
            icon: "bus",
          },
        ]}
        style={{ marginBottom: 15, borderRadius: 6 }}
      />

      {step === "begin" && renderFirstStep}
      {step === "stops" && renderSecondStep}
      {step === "buses" && renderThirdStep}

      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 2, marginTop: 2 }}>
        <Button
          onPress={onCloseForm}
          mode="outlined"
          style={{ flex: 1, marginBottom: 15, borderRadius: 6, padding: 1 }}
        >
          Cancelar
        </Button>

        <Button
          disabled={step === "begin" || step === "stops"}
          onPress={handleSubmit(onSubmit)}
          mode="contained"
          loading={loading}
          style={{ flex: 1, marginBottom: 15, borderRadius: 6, padding: 1 }}
        >
          Salvar
        </Button>
      </View>
    </View>
  );
}
