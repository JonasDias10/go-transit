import { useAuth } from "@/auth/use-auth"
import { FormProvider } from "@/components/form"
import { RHFField } from "@/components/ui"
import { ThemedView } from "@/components/ui/themed-view"
import { updateMyProfile } from "@/services/profile-service"
import { Nullable } from "@/types/app"
import { Profile } from "@/types/profiles"
import { yupResolver } from "@hookform/resolvers/yup"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { Button } from "react-native-paper"
import Toast from "react-native-toast-message"
import * as Yup from "yup"

const Schema = Yup.object({
  name: Yup.string().required("Nome é obrigatório").min(3, "Nome deve ter pelo menos 3 caracteres"),
})

export default function ProfileScreen() {
  const { profile } = useAuth()

  const queryClient = useQueryClient()

  const updateMutation = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (_, variables) => {
      Toast.show({
        type: "success",
        text1: "Nome atualizado com sucesso!",
      })

      queryClient.setQueryData<Nullable<Profile>>(["profile", profile?.id], (oldProfile) => {
        if (!oldProfile) return oldProfile

        return {
          ...oldProfile,
          name: variables.name ?? oldProfile.name,
        }
      })
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Erro ao atualizar nome. Tente novamente.",
      })
    },
  })

  const methods = useForm({
    resolver: yupResolver(Schema),
    defaultValues: {
      name: profile?.name ?? "",
    },
    mode: "onChange",
  })

  const { handleSubmit } = methods

  const onSubmit = handleSubmit((data) => {
    if (!profile?.id) return

    updateMutation.mutate({
      id: profile.id,
      name: data.name,
    })
  })

  return (
    <ThemedView style={{ padding: 16 }}>
      <FormProvider methods={methods}>
        <RHFField name="name" label="Nome Completo" />

        <Button
          mode="contained"
          onPress={onSubmit}
          loading={updateMutation.isPending}
          style={{ marginTop: 16, borderRadius: 10 }}
        >
          Salvar
        </Button>
      </FormProvider>
    </ThemedView>
  )
}
