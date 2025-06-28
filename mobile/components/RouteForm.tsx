import { CustomFormField } from "@/components/CustomFormField";
import { useTheme } from "@/hooks/useTheme";
import { addRoute, updateRoute } from "@/services/routeService";
import { Bus } from "@/types/bus";
import { Route } from "@/types/route";
import { Stop } from "@/types/stop";
import { StopType } from "@/types/stopForm";
import { ROUTE_SAVED_ERROR, ROUTE_SAVED_SUCCESS } from "@/utils/messages";
import { yupResolver } from "@hookform/resolvers/yup";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { View } from "react-native";
import { Button, SegmentedButtons } from "react-native-paper";
import Toast from "react-native-toast-message";
import * as Yup from "yup";
import { StepBuses } from "./StepBuses";
import { StepStops } from "./StepStops";

type Inputs = {
  name: string;
  buses: string[];
};

const RouteSchema = Yup.object().shape({
  name: Yup.string().max(100, "Máximo de 100 caracteres").required("Campo obrigatório"),
  buses: Yup.array().min(1, "Selecione pelo menos um veículo").required("O campo de veículos é obrigatório"),
});

type Props = {
  route?: Route;
  onCloseForm: () => void;
};

export function RouteForm({ route, onCloseForm }: Props) {
  const { theme } = useTheme();

  const [step, setStep] = useState("begin");
  const [loading, setLoading] = useState(false);

  const [orderedStops, setOrderedStops] = useState<StopType[]>(route?.stops || []);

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
      buses: (route?.buses?.map(({ id }) => id) as string[]) || ([] as string[]),
    },
    mode: "onChange",
  });

  const handleCheckboxStopsChange = (stop: Stop) => {
    const updatedStops = orderedStops.some((s) => s.id === stop.id)
      ? orderedStops.filter((s) => s.id !== stop.id)
      : [...orderedStops, { ...stop, orderInRoute: orderedStops.length }];

    setOrderedStops(updatedStops);
  };

  const handleCheckboxBusesChange = (busId: string) => {
    const selectedBuses = getValues("buses");
    const updatedBuses = selectedBuses.includes(busId)
      ? selectedBuses.filter((id) => id !== busId)
      : [...selectedBuses, busId];

    setValue("buses", updatedBuses);
    trigger("buses");
  };

  const handleDragEnd = ({ data }: { data: StopType[] }) => {
    setOrderedStops(data.map((stop, index) => ({ ...stop, orderInRoute: index })));
  };

  const onSubmit = async (data: Inputs) => {
    const { name, buses } = data;

    const selectedBuses = buses.map((id) => ({ id }) as Bus);
    const selectedStops = orderedStops.map(({ id, orderInRoute, name }) => ({ id, orderInRoute, name }) as Stop);

    try {
      setLoading(true);

      if (route) {
        await updateRoute(route.id, { ...route, name, stops: selectedStops, buses: selectedBuses });
      } else {
        await addRoute({ name, stops: selectedStops, buses: selectedBuses });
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

  const renderThirdStep = (
    <StepStops
      orderedStops={orderedStops}
      onDragEnd={handleDragEnd}
      onCheckboxStopsChange={handleCheckboxStopsChange}
    />
  );

  const renderSecondStep = (
    <StepBuses
      onCheckboxBusesChange={handleCheckboxBusesChange}
      getValues={getValues}
      erroMessage={errors.buses?.message}
    />
  );

  return (
    <View>
      <SegmentedButtons
        value={step}
        onValueChange={setStep}
        buttons={[
          {
            value: "begin",
            label: "Início",
            icon: "home",
            style: {
              backgroundColor: !!errors.name?.message ? theme.colors.errorContainer : undefined,
            },
          },
          {
            value: "buses",
            label: "Ônibus",
            icon: "bus",
            style: { backgroundColor: !!errors.buses?.message ? theme.colors.errorContainer : undefined },
          },
          { value: "stops", label: "Paradas", icon: "map-marker" },
        ]}
        style={{ marginBottom: 15, borderRadius: 6 }}
      />

      {step === "begin" && renderFirstStep}
      {step === "buses" && renderSecondStep}
      {step === "stops" && renderThirdStep}

      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 2, marginTop: 2 }}>
        <Button
          onPress={onCloseForm}
          mode="outlined"
          style={{ flex: 1, marginBottom: 15, borderRadius: 6, padding: 1 }}
        >
          Cancelar
        </Button>

        <Button
          disabled={step !== "stops" || loading || orderedStops.length < 2}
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
