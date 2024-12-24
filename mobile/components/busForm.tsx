import * as Yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { View } from "react-native";
import { FirebaseError } from "firebase/app";
import { getAuthErrorMessage } from "@/utils/firebaseErrors";
import { CustomFormField } from "@/components/CustomFormField";
import { useState } from "react";
import { Bus } from "@/types/bus";
import { Button } from "react-native-paper";

type Inputs = {
  name: string;
};

const BusSchema = Yup.object().shape({
  name: Yup.string().required("Campo obrigatório"),
});

type Props = {
  bus?: Bus;
  onCloseForm: () => void;
};

export default function BusForm({ bus, onCloseForm }: Props) {
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Inputs>({
    resolver: yupResolver(BusSchema),
    defaultValues: {
      name: bus?.name || "",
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
      <CustomFormField name="name" control={control} label="Nome" error={errors.name?.message} />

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
