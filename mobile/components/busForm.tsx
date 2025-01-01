import { useEffect, useMemo, useState } from "react";
import * as Yup from "yup";
import { set, useFieldArray, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { FlatList, ScrollView, View } from "react-native";
import { CustomFormField } from "@/components/CustomFormField";
import { Bus } from "@/types/bus";
import { Button, IconButton, ProgressBar, Text, Checkbox, SegmentedButtons, TextInput } from "react-native-paper";
import { BUS_SAVED_SUCCESS, BUS_SAVED_ERROR } from "@/utils/messages";
import { addBus, updateBus } from "@/services/busService";
import { getAllStops } from "@/services/stopService";
import { Stop } from "@/types/stop";

import Toast from "react-native-toast-message";

type Schedule = {
  time: string;
};

type Inputs = {
  name: string;
  schedule: Schedule[];
  selectedStops: string[];
  seats: number;
};

const BusSchema = Yup.object().shape({
  name: Yup.string().required("Campo obrigatório"),
  schedule: Yup.array()
    .of(
      Yup.object().shape({
        time: Yup.string()
          .matches(/^([01]\d|2[0-3]):([0-5]\d)$/, "O formato deve ser HH:mm (12:00)")
          .required("Horário é obrigatório"),
      }),
    )
    .min(1, "Selecione pelo menos um horário")
    .required("O campo de horários é obrigatório"),
  selectedStops: Yup.array().min(1, "Selecione pelo menos uma parada").required("O campo de paradas é obrigatório"),
  seats: Yup.number().typeError("Apenas números").required("O campo de assentos é obrigatório"),
});

type Props = {
  bus?: Bus;
  onCloseForm: () => void;
};

export function BusForm({ bus, onCloseForm }: Props) {
  const [step, setStep] = useState("begin");
  const [stopsFilter, setStopsFilter] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingBuses, setLoadingBuses] = useState(false);
  const [stops, setStops] = useState<Stop[]>([]);

  useEffect(() => {
    setLoadingBuses(true);

    getAllStops()
      .then((data) => setStops(data))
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
    resolver: yupResolver(BusSchema),
    defaultValues: {
      name: bus?.name || "",
      schedule: bus?.schedule?.map((time) => ({ time })) || [{ time: "" }],
      selectedStops: bus?.stops?.map((stop) => stop.id) || [],
      seats: bus?.seats || 0,
    },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray<Inputs>({
    control,
    name: "schedule",
  });

  const handleCheckboxChange = (stopId: string) => {
    const selectedStops = getValues("selectedStops");

    const updatedStops = selectedStops.includes(stopId)
      ? selectedStops.filter((id) => id !== stopId)
      : [...selectedStops, stopId];

    setValue("selectedStops", updatedStops);

    trigger("selectedStops");
  };

  const onSubmit = async (data: Inputs) => {
    const { name, schedule, selectedStops, seats } = data;

    const selectedStopsIds = selectedStops.map((id) => ({ id }) as Stop);

    try {
      setLoading(true);

      if (bus) {
        await updateBus(bus!.id, {
          ...bus,
          name,
          schedule: schedule.map(({ time }) => time),
          stops: selectedStopsIds,
          seats,
        });
      } else {
        await addBus({
          name,
          schedule: schedule.map(({ time }) => time),
          stops: selectedStopsIds,
          seats,
        });
      }

      Toast.show({
        type: "success",
        text1: BUS_SAVED_SUCCESS,
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: BUS_SAVED_ERROR,
      });

      console.error(error);
    } finally {
      setLoading(false);
      onCloseForm();
    }
  };

  const renderFirstStep = (
    <ScrollView style={{ maxHeight: 500 }}>
      <CustomFormField name="name" control={control} label="Nome" error={errors.name?.message} />

      <CustomFormField name="seats" type="numeric" control={control} label="Assentos" error={errors.seats?.message} />

      <View>
        <Text variant="titleMedium">Horários:</Text>

        {fields.map((_, index) => (
          <View key={index} style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
            <View style={{ flex: 1 }}>
              <CustomFormField
                name={`schedule.${index}.time`}
                control={control}
                label="HH:mm"
                error={errors.schedule?.[index]?.time?.message}
              />
            </View>

            <IconButton icon="delete" size={22} onPress={() => remove(index)} />
          </View>
        ))}

        <Button
          mode="contained"
          icon="plus"
          onPress={() => append({ time: "" })}
          style={{ marginBottom: 15, borderRadius: 6, padding: 1 }}
        >
          Adicionar horário
        </Button>
      </View>
    </ScrollView>
  );

  const filterStops = useMemo(() => {
    if (!stopsFilter) return stops;

    return stops.filter((stop) => stop.title.toLowerCase().includes(stopsFilter.toLowerCase()));
  }, [stopsFilter, stops]);

  const renderSecondStep = (
    <View>
      <TextInput
        mode="outlined"
        label="Buscar paradas"
        value={stopsFilter}
        onChangeText={setStopsFilter}
        style={{ marginBottom: 15 }}
      />

      <Text variant="titleMedium">Paradas:</Text>

      {loadingBuses ? (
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
              <Text style={{ flex: 1 }}>{item.title}</Text>

              <Checkbox
                status={getValues("selectedStops").includes(item.id) ? "checked" : "unchecked"}
                onPress={() => handleCheckboxChange(item.id)}
              />
            </View>
          )}
          keyExtractor={(item) => item.id}
        />
      )}

      <Text variant="bodyMedium" style={{ marginBottom: 15, color: "red" }}>
        {errors.selectedStops?.message}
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
        ]}
        style={{ marginBottom: 15, borderRadius: 6 }}
      />

      {step === "begin" ? renderFirstStep : renderSecondStep}

      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 2 }}>
        <Button
          onPress={onCloseForm}
          mode="outlined"
          style={{ flex: 1, marginBottom: 15, borderRadius: 6, padding: 1 }}
        >
          Cancelar
        </Button>

        <Button
          disabled={step === "begin"}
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
