import { CustomFormField } from "@/components/CustomFormField";
import { ThemedButton } from "@/components/ThemedButton";
import { ThemedView } from "@/components/ThemedView";
import { auth } from "@/config/firebase";
import { getAuthErrorMessage } from "@/utils/firebaseErrors";
import { EMAIL_INVALID, EMAIL_REQUIRED, RESET_PASSWORD_SENT } from "@/utils/messages";
import { yupResolver } from "@hookform/resolvers/yup";
import { Link, router } from "expo-router";
import { FirebaseError } from "firebase/app";
import { sendPasswordResetEmail } from "firebase/auth";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { View } from "react-native";
import { Text } from "react-native-paper";
import * as Yup from "yup";

import Toast from "react-native-toast-message";

type Inputs = {
  email: string;
};

const ForgotPasswordSchema = Yup.object().shape({
  email: Yup.string().email(EMAIL_INVALID).required(EMAIL_REQUIRED),
});

export default function ForgotPasswordScreen() {
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Inputs>({
    resolver: yupResolver(ForgotPasswordSchema),
    defaultValues: {
      email: "",
    },
    mode: "onChange",
  });

  const onSubmit = async (data: Inputs) => {
    const { email } = data;

    try {
      setLoading(true);

      await sendPasswordResetEmail(auth, email);

      Toast.show({
        type: "success",
        text1: RESET_PASSWORD_SENT,
        visibilityTime: 5000,
      });

      router.navigate("/(auth)/sign-in");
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
      setLoading(false);
    }
  };

  return (
    <ThemedView style={{ padding: 20, justifyContent: "space-between" }}>
      <View>
        <Text variant="titleLarge">Esqueceu sua senha?</Text>
        <Text variant="bodyLarge" style={{ marginTop: 5 }}>
          Não se preocupe, vamos te ajudar a redefinir sua senha.
        </Text>

        <View style={{ marginTop: 10 }}>
          <CustomFormField name="email" control={control} label="E-mail" error={errors.email?.message} icon="email" />

          <ThemedButton
            onPress={handleSubmit(onSubmit)}
            mode="contained"
            loading={loading}
            style={{ marginTop: 15, borderRadius: 6, padding: 8 }}
          >
            Redefinir Senha
          </ThemedButton>
        </View>
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          marginTop: 20,
        }}
      >
        <Text>Lembrou da sua senha? </Text>
        <Link href="/sign-in">
          <Text style={{ fontWeight: "bold", color: "purple" }}>Fazer Login</Text>
        </Link>
      </View>
    </ThemedView>
  );
}
