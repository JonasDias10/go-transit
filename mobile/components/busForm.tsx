import { useState } from "react";
import * as Yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { View } from "react-native";
import { CustomFormField } from "@/components/CustomFormField";
import { Bus } from "@/types/bus";
import { Button } from "react-native-paper";
import { BUS_SAVED_SUCCESS, BUS_SAVED_ERROR } from "@/utils/messages";
import { addBus, updateBus } from "@/services/busService";

import Toast from "react-native-toast-message";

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
    const { name } = data;

    try {
      setLoading(true);

      if (bus) {
        await updateBus(bus.id, {
          name,
        });
      } else {
        await addBus({
          name,
          schedule: [],
          stops: [],
        });

        Toast.show({
          type: "success",
          text1: BUS_SAVED_SUCCESS,
        });
      }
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
    <View style={{ marginTop: 10 }}>
      <CustomFormField name="name" control={control} label="Nome" error={errors.name?.message} />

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
