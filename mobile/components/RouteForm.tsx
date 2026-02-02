import { CustomFormField } from "@/components/CustomFormField";
import { useTheme } from "@/hooks/useTheme";
import { addRoute, AddRouteType, updateRoute } from "@/services/routeService";
import { Bus } from "@/types/bus";
import { Route } from "@/types/route";
import { Stop } from "@/types/stop";
import { StopType } from "@/types/stopForm";
import { ROUTE_SAVED_ERROR, ROUTE_SAVED_SUCCESS } from "@/utils/messages";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { View } from "react-native";
import { Button, SegmentedButtons } from "react-native-paper";
import Toast from "react-native-toast-message";
import * as Yup from "yup";
import { StepBuses } from "./StepBuses";
import { StepStops } from "./StepStops";

type SegmentedProps = { hasError: boolean; isActive: boolean };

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
  onCloseForm: VoidFunction;
};

export function RouteForm({ route, onCloseForm }: Props) {
  const { theme } = useTheme();

  const [step, setStep] = useState("begin");

  const queryClient = useQueryClient();

  const [orderedStops, setOrderedStops] = useState<StopType[]>(route?.stops || []);

  const addMutation = useMutation({
    mutationFn: (data: AddRouteType) => addRoute(data),
    onSuccess: () => {
      Toast.show({
        type: "success",
        text1: ROUTE_SAVED_SUCCESS,
      });
      onCloseForm();

      queryClient.invalidateQueries({ queryKey: ["stops"] });
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: ROUTE_SAVED_ERROR,
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: Partial<AddRouteType>) => updateRoute(route!.id, data),
    onSuccess: () => {
      Toast.show({
        type: "success",
        text1: ROUTE_SAVED_SUCCESS,
      });
      onCloseForm();

      queryClient.invalidateQueries({ queryKey: ["stops"] });
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: ROUTE_SAVED_ERROR,
      });
    },
  });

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

  const onSubmit = (data: Inputs) => {
    const { name, buses } = data;

    const selectedBuses = buses.map((id) => ({ id }) as Bus);
    const selectedStops = orderedStops as Stop[];

    if (route) {
      updateMutation.mutate({
        ...route,
        name,
        stops: selectedStops,
        buses: selectedBuses,
      });

      return;
    }

    addMutation.mutate({
      name,
      stops: selectedStops,
      buses: selectedBuses,
    });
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

  const getSegmentBackgroundColor = ({ hasError, isActive }: SegmentedProps) => {
    if (hasError) return theme.colors.errorContainer;
    if (isActive) return theme.colors.primaryContainer;
    return theme.colors.surface;
  };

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
              backgroundColor: getSegmentBackgroundColor({
                hasError: !!errors.name,
                isActive: step === "begin",
              }),
            },
          },
          {
            value: "buses",
            label: "Ônibus",
            icon: "bus",
            style: {
              backgroundColor: getSegmentBackgroundColor({
                hasError: !!errors.buses,
                isActive: step === "buses",
              }),
            },
          },
          {
            value: "stops",
            label: "Paradas",
            icon: "map-marker",
            style: {
              backgroundColor: getSegmentBackgroundColor({
                hasError: false,
                isActive: step === "stops",
              }),
            },
          },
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
          disabled={step !== "stops" || addMutation.isPending || updateMutation.isPending || orderedStops.length < 2}
          onPress={handleSubmit(onSubmit)}
          mode="contained"
          loading={addMutation.isPending || updateMutation.isPending}
          style={{ flex: 1, marginBottom: 15, borderRadius: 6, padding: 1 }}
        >
          Salvar
        </Button>
      </View>
    </View>
  );
}
