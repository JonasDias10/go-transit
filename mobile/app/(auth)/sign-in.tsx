import { CustomFormField } from "@/components/CustomFormField";
import { ThemedButton } from "@/components/ThemedButton";
import { ThemedView } from "@/components/ThemedView";
import { auth } from "@/config/firebase";
import { getAuthErrorMessage } from "@/utils/firebaseErrors";
import { EMAIL_INVALID, EMAIL_REQUIRED, PASSWORD_REQUIRED, PASSWORD_SHORT } from "@/utils/messages";
import { yupResolver } from "@hookform/resolvers/yup";
import { Link, router } from "expo-router";
import { FirebaseError } from "firebase/app";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { View } from "react-native";
import { Text } from "react-native-paper";
import * as Yup from "yup";

import Toast from "react-native-toast-message";

type Inputs = {
  email: string;
  password: string;
};

const SignSchema = Yup.object().shape({
  email: Yup.string().email(EMAIL_INVALID).required(EMAIL_REQUIRED),
  password: Yup.string().required(PASSWORD_REQUIRED).min(8, PASSWORD_SHORT),
});

export default function SignInScreen() {
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Inputs>({
    resolver: yupResolver(SignSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onChange",
  });

  const onSubmit = async (data: Inputs) => {
    const { email, password } = data;

    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
      router.navigate("/(tabs)");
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
    <ThemedView style={{ flex: 1, padding: 20, justifyContent: "space-between" }}>
      <View>
        <Text variant="titleLarge">Bem-vindo de volta! Aventure-se novamente.</Text>
        <Text variant="bodyLarge" style={{ marginTop: 5 }}>
          Pronto para explorar? Faça login agora!
        </Text>

        <View style={{ marginTop: 30 }}>
          <CustomFormField name="email" control={control} label="E-mail" error={errors.email?.message} icon="email" />

          <CustomFormField
            name="password"
            control={control}
            label="Senha"
            secureTextEntry
            error={errors.password?.message}
            icon="lock"
          />

          <Link href="/forgot-password" style={{ alignSelf: "flex-end", marginBottom: 20 }}>
            <Text style={{ fontWeight: "bold", color: "purple" }}>Esqueceu a senha?</Text>
          </Link>

          <ThemedButton
            onPress={handleSubmit(onSubmit)}
            mode="contained"
            loading={loading}
            style={{ marginBottom: 15, borderRadius: 6, padding: 8 }}
          >
            Entrar
          </ThemedButton>
        </View>
      </View>

      <View style={{ flexDirection: "row", justifyContent: "center" }}>
        <Text>Não tem uma conta? </Text>
        <Link href="/sign-up">
          <Text style={{ fontWeight: "bold", color: "purple" }}>Criar Conta</Text>
        </Link>
      </View>
    </ThemedView>
  );
}
