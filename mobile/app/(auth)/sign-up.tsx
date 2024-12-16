import * as Yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { CustomFormField } from "@/components/CustomFormField";
import { ThemedButton } from "@/components/ThemedButton";
import { ThemedView } from "@/components/ThemedView";
import { auth } from "@/config/firebase";
import {
  CONFIRM_PASSWORD_REQUIRED,
  EMAIL_INVALID,
  PASSWORD_REQUIRED,
  USERNAME_REQUIRED,
  PASSWORDS_DO_NOT_MATCH,
  EMAIL_REQUIRED,
  PASSWORD_SHORT,
  CNH_REQUIRED,
  CNH_INVALID,
} from "@/utils/messages";
import { CNH_PATTERN } from "@/utils/validationPatterns";
import { useNotifications } from "@/hooks/useNotification";
import { addUserData } from "@/services/userService";
import { getAuthErrorMessage } from "@/utils/firebaseErrors";
import { Link, router } from "expo-router";
import { FirebaseError } from "firebase/app";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ScrollView, View } from "react-native";
import { Switch, Text } from "react-native-paper";

type Inputs = {
  name: string;
  email: string;
  isDriver: boolean;
  driverLicense?: string;
  password: string;
  confirmPassword: string;
};

const SignSchema = Yup.object().shape({
  name: Yup.string().required(USERNAME_REQUIRED),
  email: Yup.string().email(EMAIL_INVALID).required(EMAIL_REQUIRED),
  isDriver: Yup.boolean().required(),
  driverLicense: Yup.lazy(() =>
    Yup.string().when("isDriver", {
      is: true,
      then: (schema) => schema.required(CNH_REQUIRED).matches(CNH_PATTERN, CNH_INVALID),
      otherwise: (schema) => schema.notRequired(),
    }),
  ),
  password: Yup.string().required(PASSWORD_REQUIRED).min(8, PASSWORD_SHORT),
  confirmPassword: Yup.string()
    .required(CONFIRM_PASSWORD_REQUIRED)
    .oneOf([Yup.ref("password")], PASSWORDS_DO_NOT_MATCH),
});

export default function SignUpScreen() {
  const { enqueueNotification } = useNotifications();

  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
    trigger,
  } = useForm<Inputs>({
    resolver: yupResolver(SignSchema),
    defaultValues: {
      name: "",
      email: "",
      driverLicense: "",
      password: "",
      isDriver: false,
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const onSubmit = async (data: Inputs) => {
    const { name, email, password, driverLicense, isDriver } = data;

    try {
      setLoading(true);

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      const user = userCredential.user;

      if (user) {
        await updateProfile(user, {
          displayName: name,
        });

        await addUserData(user.uid, {
          isDriver,
          driverLicense: isDriver ? driverLicense! : "",
          name,
          email,
          role: isDriver ? "driver" : "user",
        });
      }

      router.navigate("/(tabs)");
    } catch (error) {
      if (error instanceof FirebaseError) {
        const errorCode = error.code;
        const errorMessage = getAuthErrorMessage(errorCode);
        enqueueNotification(errorMessage);
        console.log(errorMessage);
      }
    } finally {
      setLoading(false);
      reset();
    }
  };

  return (
    <ThemedView style={{ flex: 1, padding: 20, justifyContent: "space-between" }}>
      <ScrollView>
        <Text variant="titleLarge">Vamos nessa! Cadastre-se e desbrave novos caminhos!</Text>
        <Text variant="bodyLarge" style={{ marginTop: 5 }}>
          É só criar uma conta gratuita e a aventura começa!
        </Text>

        <View style={{ marginTop: 30 }}>
          <CustomFormField control={control} name="name" label="Nome" error={errors.name?.message} icon="account" />

          <CustomFormField control={control} name="email" label="E-mail" error={errors.email?.message} icon="email" />

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text>Você é Motorista?</Text>

            <Controller
              control={control}
              name="isDriver"
              render={({ field: { onChange, value } }) => (
                <Switch
                  value={value}
                  onValueChange={(value) => {
                    onChange(value);
                    trigger("isDriver");
                  }}
                />
              )}
            />
          </View>

          {getValues("isDriver") && (
            <CustomFormField
              control={control}
              name="driverLicense"
              label="CNH"
              error={errors.driverLicense?.message}
              icon="car"
            />
          )}

          <CustomFormField
            control={control}
            name="password"
            label="Senha"
            error={errors.password?.message}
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
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            style={{ marginVertical: 15, borderRadius: 6, padding: 8 }}
          >
            Criar Conta
          </ThemedButton>
        </View>
      </ScrollView>

      <View style={{ flexDirection: "row", justifyContent: "center" }}>
        <Text>Já tem uma conta? </Text>
        <Link href="/sign-in">
          <Text style={{ fontWeight: "bold", color: "purple" }}>Fazer Login</Text>
        </Link>
      </View>
    </ThemedView>
  );
}
