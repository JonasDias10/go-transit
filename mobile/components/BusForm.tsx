import { CustomFormField } from "@/components/CustomFormField";
import { addBus, updateBus } from "@/services/busService";
import { Bus } from "@/types/bus";
import { BUS_SAVED_ERROR, BUS_SAVED_SUCCESS } from "@/utils/messages";
import { yupResolver } from "@hookform/resolvers/yup";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { ScrollView, View } from "react-native";
import { Button, IconButton, Text } from "react-native-paper";
import * as Yup from "yup";

import Toast from "react-native-toast-message";

type Schedule = {
  time: string;
};

type Inputs = {
  name: string;
  schedule: Schedule[];
  seats: number;
  licensePlate: string;
};

const BusSchema = Yup.object().shape({
  name: Yup.string().max(100, "Máximo de 100 caracteres").required("Campo obrigatório"),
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
  seats: Yup.number().typeError("Apenas números").required("O campo de assentos é obrigatório"),
  licensePlate: Yup.string().required("A placa é obrigatória"),
});

type Props = {
  bus?: Bus;
  onCloseForm: () => void;
};

export function BusForm({ bus, onCloseForm }: Props) {
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Inputs>({
    resolver: yupResolver(BusSchema),
    defaultValues: {
      name: bus?.name || "",
      schedule: bus?.schedule?.map((time) => ({ time })) || [{ time: "" }],
      seats: bus?.seats || 0,
      licensePlate: bus?.licensePlate || "",
    },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray<Inputs>({
    control,
    name: "schedule",
  });

  const onSubmit = async (data: Inputs) => {
    const { name, schedule, seats, licensePlate } = data;

    try {
      setLoading(true);

      if (bus) {
        await updateBus(bus!.id, {
          ...bus,
          name,
          schedule: schedule.map(({ time }) => time),
          seats,
          licensePlate,
        });
      } else {
        await addBus({
          name,
          schedule: schedule.map(({ time }) => time),
          seats,
          licensePlate,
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

  return (
    <ScrollView style={{ maxHeight: 500 }}>
      <CustomFormField name="name" control={control} label="Nome" error={errors.name?.message} />

      <CustomFormField name="seats" type="numeric" control={control} label="Assentos" error={errors.seats?.message} />

      <CustomFormField name="licensePlate" control={control} label="Placa" error={errors.licensePlate?.message} />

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

      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 2 }}>
        <Button
          onPress={onCloseForm}
          mode="outlined"
          style={{ flex: 1, marginBottom: 15, borderRadius: 6, padding: 1 }}
        >
          Cancelar
        </Button>

        <Button
          onPress={handleSubmit(onSubmit)}
          mode="contained"
          loading={loading}
          style={{ flex: 1, marginBottom: 15, borderRadius: 6, padding: 1 }}
        >
          Salvar
        </Button>
      </View>
    </ScrollView>
  );
}
