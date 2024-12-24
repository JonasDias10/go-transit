import { useState } from "react";
import * as Yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { View } from "react-native";
import { ThemedButton } from "@/components/ThemedButton";
import { FirebaseError } from "firebase/app";
import { getAuthErrorMessage } from "@/utils/firebaseErrors";
import { CustomFormField } from "@/components/CustomFormField";
import { Stop } from "@/types/stop";
import { Button } from "react-native-paper";

type Inputs = {
  title: string;
  latitude: number;
  longitude: number;
};

const StopSchema = Yup.object().shape({
  title: Yup.string().required("Campo obrigatório"),
  latitude: Yup.number().required("Campo obrigatório"),
  longitude: Yup.number().required("Campo obrigatório"),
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
    try {
      setLoading(true);
      console.log(data);
    } catch (error) {
      if (error instanceof FirebaseError) {
        const errorCode = error.code;
        const errorMessage = getAuthErrorMessage(errorCode);
      }
    } finally {
      setLoading(false);
      onCloseForm();
    }
  };

  return (
    <View style={{ marginTop: 30 }}>
      <CustomFormField name="title" control={control} label="Título" error={errors.title?.message} />

      <CustomFormField name="latitude" control={control} label="Latitude" error={errors.latitude?.message} />

      <CustomFormField name="longitude" control={control} label="Longitude" error={errors.longitude?.message} />

      <Button
        onPress={handleSubmit(onSubmit)}
        mode="contained"
        loading={loading}
        style={{ marginBottom: 15, borderRadius: 6, padding: 2 }}
      >
        Salvar
      </Button>

      <Button
        onPress={onCloseForm}
        mode="outlined"
        loading={loading}
        style={{ marginBottom: 15, borderRadius: 6, padding: 2 }}
      >
        Cancelar
      </Button>
    </View>
  );
}
