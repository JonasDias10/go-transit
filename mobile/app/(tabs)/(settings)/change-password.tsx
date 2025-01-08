import { CustomFormField } from "@/components/CustomFormField";
import { ThemedButton } from "@/components/ThemedButton";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/hooks/useAuth";
import { getAuthErrorMessage } from "@/utils/firebaseErrors";
import {
  CONFIRM_PASSWORD_REQUIRED,
  NEW_PASSWORD_MUST_BE_DIFFERENT,
  PASSWORD_INVALID,
  PASSWORD_REQUIRED,
  PASSWORDS_DO_NOT_MATCH,
} from "@/utils/messages";
import { yupResolver } from "@hookform/resolvers/yup";
import { router } from "expo-router";
import { FirebaseError } from "firebase/app";
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { View } from "react-native";
import * as Yup from "yup";

import Toast from "react-native-toast-message";

type Inputs = {
  password: string;
  newPassword: string;
  confirmPassword: string;
};

const ChangePasswordSchema = Yup.object().shape({
  password: Yup.string().required(PASSWORD_REQUIRED).min(8, PASSWORD_INVALID),
  newPassword: Yup.string()
    .required(PASSWORD_REQUIRED)
    .min(8, PASSWORD_INVALID)
    .notOneOf([Yup.ref("password")], NEW_PASSWORD_MUST_BE_DIFFERENT),
  confirmPassword: Yup.string()
    .required(CONFIRM_PASSWORD_REQUIRED)
    .oneOf([Yup.ref("newPassword")], PASSWORDS_DO_NOT_MATCH),
});

export default function ChangePasswordScreen() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    getValues,
    reset,
  } = useForm<Inputs>({
    resolver: yupResolver(ChangePasswordSchema),
    defaultValues: {
      password: "",
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const onSubmit = async (data: Inputs) => {
    const { password, newPassword } = data;

    try {
      setLoading(true);

      const credential = EmailAuthProvider.credential(user!.email!, password);

      await reauthenticateWithCredential(user!, credential);
      await updatePassword(user!, newPassword);

      Toast.show({
        type: "success",
        text1: "Senha alterada com sucesso!",
      });

      router.back();
    } catch (error) {
      if (error instanceof FirebaseError) {
        const errorCode = error.code;
        const errorMessage = getAuthErrorMessage(errorCode);

        Toast.show({
          type: "error",
          text1: errorMessage,
        });
      }
    } finally {
      reset();
      setLoading(false);
    }
  };

  return (
    <ThemedView style={{ flex: 1, paddingHorizontal: 20, paddingTop: 10 }}>
      <View>
        <CustomFormField
          control={control}
          name="password"
          label="Senha atual"
          error={errors.password?.message}
          secureTextEntry
          icon="lock"
        />

        <CustomFormField
          control={control}
          name="newPassword"
          label="Nova senha"
          error={errors.newPassword?.message}
          secureTextEntry
          icon="lock"
        />

        <CustomFormField
          control={control}
          name="confirmPassword"
          label="Confirme sua senha"
          error={errors.confirmPassword?.message}
          secureTextEntry
          icon="lock"
        />

        <ThemedButton
          mode="contained"
          loading={loading}
          onPress={handleSubmit(onSubmit)}
          style={{ marginVertical: 15, borderRadius: 6, padding: 8 }}
        >
          Alterar Senha
        </ThemedButton>
      </View>
    </ThemedView>
  );
}
