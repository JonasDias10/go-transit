import { useState } from "react";
import * as Yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { View } from "react-native";
import { CustomFormField } from "@/components/CustomFormField";
import { Stop } from "@/types/stop";
import { Button } from "react-native-paper";
import { addStop, updateStop } from "@/services/stopService";
import { STOP_SAVED_SUCCESS, STOP_SAVED_ERROR } from "@/utils/messages";

import Toast from "react-native-toast-message";

type Inputs = {
  title: string;
  latitude: number;
  longitude: number;
};

const StopSchema = Yup.object().shape({
  title: Yup.string().max(50, "Máximo de 50 caracteres").min(2, "Mínimo de 2 caracteres").required("Campo obrigatório"),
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

export default function StopForm({ stop, onCloseForm }: Props) {
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Inputs>({
    resolver: yupResolver(StopSchema),
    defaultValues: {
      title: stop?.title || "",
      latitude: stop?.latitude || 0,
      longitude: stop?.longitude || 0,
    },
    mode: "onChange",
  });

  const onSubmit = async (data: Inputs) => {
    const { title, latitude, longitude } = data;

    try {
      setLoading(true);

      if (stop?.id) {
        await updateStop(stop.id, { title, latitude, longitude });
      } else {
        await addStop({ title, latitude, longitude, buses: [] });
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
      <CustomFormField name="title" control={control} label="Título" error={errors.title?.message} />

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
