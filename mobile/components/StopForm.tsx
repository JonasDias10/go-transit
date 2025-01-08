import { CustomFormField } from "@/components/CustomFormField";
import { addStop, updateStop } from "@/services/stopService";
import { Stop } from "@/types/stop";
import { STOP_SAVED_ERROR, STOP_SAVED_SUCCESS } from "@/utils/messages";
import { yupResolver } from "@hookform/resolvers/yup";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { View } from "react-native";
import { Button } from "react-native-paper";
import * as Yup from "yup";

import Toast from "react-native-toast-message";

type Inputs = {
  name: string;
  latitude: number;
  longitude: number;
};

const StopSchema = Yup.object().shape({
  name: Yup.string()
    .max(100, "Máximo de 100 caracteres")
    .min(2, "Mínimo de 2 caracteres")
    .required("Campo obrigatório"),
  latitude: Yup.number()
    .typeError("Apenas números")
    .required("Campo obrigatório")
    .min(-90, "Latitude mínima é -90")
    .max(90, "Latitude máxima é 90"),
  longitude: Yup.number()
    .typeError("Apenas números")
    .required("Campo obrigatório")
    .min(-180, "Longitude mínima é -180")
    .max(180, "Longitude máxima é 180"),
});

type Props = {
  stop?: Stop;
  onCloseForm: () => void;
};

export function StopForm({ stop, onCloseForm }: Props) {
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Inputs>({
    resolver: yupResolver(StopSchema),
    defaultValues: {
      name: stop?.name || "",
      latitude: stop?.latitude || 0,
      longitude: stop?.longitude || 0,
    },
    mode: "onChange",
  });

  const onSubmit = async (data: Inputs) => {
    const { name, latitude, longitude } = data;

    try {
      setLoading(true);

      if (stop?.id) {
        await updateStop(stop.id, { name, latitude, longitude });
      } else {
        await addStop({ name, latitude, longitude });
      }

      Toast.show({
        type: "success",
        text1: STOP_SAVED_SUCCESS,
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: STOP_SAVED_ERROR,
      });

      console.error(error);
    } finally {
      setLoading(false);
      onCloseForm();
    }
  };

  return (
    <View style={{ marginTop: 10 }}>
      <CustomFormField name="name" control={control} label="Título" error={errors.name?.message} />

      <CustomFormField
        name="latitude"
        type="numeric"
        control={control}
        label="Latitude"
        error={errors.latitude?.message}
      />

      <CustomFormField
        name="longitude"
        type="numeric"
        control={control}
        label="Longitude"
        error={errors.longitude?.message}
      />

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
    </View>
  );
}
