import { updateUser } from "@/services/userService";
import { ROLES } from "@/types/roles";
import { UserType } from "@/types/user";
import { CNH_INVALID, CNH_REQUIRED, USER_SAVED_ERROR, USER_SAVED_SUCCESS } from "@/utils/messages";
import { CNH_PATTERN } from "@/utils/validationPatterns";
import { yupResolver } from "@hookform/resolvers/yup";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";
import { Button, SegmentedButtons, Switch, Text } from "react-native-paper";
import Toast from "react-native-toast-message";
import * as Yup from "yup";
import { CustomFormField } from "./CustomFormField";

type Inputs = Pick<UserType, "role" | "blocked"> & {
  driverLicense?: string;
};

const UserSchema = Yup.object().shape({
  role: Yup.string().required("O campo é obrigatório").oneOf(ROLES, "Opção inválida"),
  blocked: Yup.boolean().required("O campo é obrigatório"),
  driverLicense: Yup.lazy(() =>
    Yup.string().when("role", {
      is: "driver",
      then: (schema) => schema.required(CNH_REQUIRED).matches(CNH_PATTERN, CNH_INVALID),
      otherwise: (schema) => schema.notRequired(),
    }),
  ),
});

type Props = {
  user?: UserType;
  onCloseForm: () => void;
  setUsers: React.Dispatch<React.SetStateAction<UserType[]>>;
};

export function UserForm({ user, onCloseForm, setUsers }: Props) {
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<Inputs>({
    resolver: yupResolver(UserSchema),
    defaultValues: {
      role: user?.role || "user",
      blocked: user?.blocked || false,
      driverLicense: user?.driverLicense || "",
    },
    mode: "onChange",
  });

  const onSubmit = async (data: Inputs) => {
    const { role, blocked, driverLicense } = data;

    try {
      setLoading(true);

      if (user) {
        await updateUser(user.id, { role, blocked, driverLicense });

        Toast.show({
          type: "success",
          text1: USER_SAVED_SUCCESS,
        });

        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, role, blocked, driverLicense: driverLicense || "" } : u)),
        );
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: USER_SAVED_ERROR,
      });

      console.error(error);
    } finally {
      setLoading(false);
      onCloseForm();
    }
  };

  return (
    <View style={{ marginTop: 10 }}>
      <View style={{ flexDirection: "column", gap: 10, marginBottom: 10 }}>
        <Controller
          control={control}
          name="role"
          render={({ field: { onChange, value } }) => (
            <SegmentedButtons
              value={value}
              onValueChange={(value) => {
                onChange(value);
                trigger("role");
              }}
              buttons={[
                {
                  value: "user",
                  label: "Usuário",
                },
                {
                  value: "driver",
                  label: "Motorista",
                },
                {
                  value: "admin",
                  label: "Admin",
                },
              ]}
            />
          )}
        />

        <Controller
          control={control}
          name="blocked"
          render={({ field: { onChange, value } }) => (
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text variant="bodyMedium">Bloquear Usuário</Text>

              <Switch value={value} onValueChange={onChange} />
            </View>
          )}
        />

        {getValues("role") === "driver" && (
          <CustomFormField control={control} name="driverLicense" label="CNH" error={errors.driverLicense?.message} />
        )}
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
    </View>
  );
}
