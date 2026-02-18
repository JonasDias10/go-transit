import { updateProfileAdmin } from "@/services/profile-service"
import { Nullable } from "@/types/app"
import { Profile } from "@/types/profiles"
import { ROLES, rolesLabels, RoleType } from "@/types/roles"
import { CNH_PATTERN } from "@/utils/patterns"
import { yupResolver } from "@hookform/resolvers/yup"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useMemo } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { ScrollView, View } from "react-native"
import { Button, SegmentedButtons, Switch, Text } from "react-native-paper"
import Toast from "react-native-toast-message"
import * as Yup from "yup"
import { FormProvider, RHFField } from "../form"

const Schema = Yup.object().shape({
  roles: Yup.array()
    .of(Yup.string().required().oneOf(Object.values(ROLES), "Opção inválida"))
    .min(1, "Selecione ao menos um papel")
    .required("O campo é obrigatório"),
  blocked: Yup.boolean().required("O campo é obrigatório"),
  driverLicense: Yup.string().when("roles", {
    is: (roles?: RoleType[]) => Array.isArray(roles) && roles.includes(ROLES.DRIVER),
    then: (schema) => schema.required("CNH é obrigatória").matches(CNH_PATTERN, "CNH inválida"),
    otherwise: (schema) => schema.notRequired().nullable(),
  }),
})

type Props = {
  profile: Nullable<Profile>
  onCloseForm: VoidFunction
}

export function UserForm({ profile, onCloseForm }: Props) {
  const queryClient = useQueryClient()

  const updateMutation = useMutation({
    mutationFn: updateProfileAdmin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"], exact: false })

      Toast.show({
        type: "success",
        text1: "Usuário atualizado com sucesso!",
      })

      onCloseForm()
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Erro ao atualizar o usuário. Tente novamente.",
      })
    },
  })

  const methods = useForm({
    resolver: yupResolver(Schema),
    defaultValues: {
      roles: profile?.roles || [],
      blocked: profile?.blocked || false,
      driverLicense: profile?.driver_license || "",
    },
    mode: "onChange",
  })

  const { control, handleSubmit } = methods

  const onSubmit = handleSubmit((data) => {
    if (!profile?.id) return

    updateMutation.mutate({
      id: profile.id,
      roles: data.roles || [],
      blocked: data.blocked,
      driver_license: data.driverLicense,
    })
  })

  const roles = useWatch({
    control,
    name: "roles",
  })

  const isDriver = useMemo(() => roles.includes(ROLES.DRIVER), [roles])

  return (
    <FormProvider methods={methods}>
      <View style={{ marginTop: 10 }}>
        <View style={{ marginBottom: 10 }}>
          <Controller
            control={control}
            name="roles"
            render={({ field: { onChange, value } }) => (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ minWidth: "100%" }}
              >
                <SegmentedButtons
                  value={value}
                  onValueChange={onChange}
                  style={{ flex: 1 }}
                  buttons={[
                    {
                      value: ROLES.ADMIN,
                      label: rolesLabels[ROLES.ADMIN],
                      style: { borderTopLeftRadius: 6, borderBottomLeftRadius: 6 },
                    },
                    {
                      value: ROLES.USER,
                      label: rolesLabels[ROLES.USER],
                      style: { borderRadius: 0 },
                    },
                    {
                      value: ROLES.DRIVER,
                      label: rolesLabels[ROLES.DRIVER],
                      style: { borderTopRightRadius: 6, borderBottomRightRadius: 6 },
                    },
                  ]}
                  multiSelect
                />
              </ScrollView>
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

          {isDriver && <RHFField name="driverLicense" label="CNH" />}
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 2 }}>
          <Button
            onPress={onCloseForm}
            mode="outlined"
            style={{ flex: 1, marginBottom: 15, borderRadius: 10, padding: 1 }}
          >
            Cancelar
          </Button>

          <Button
            onPress={onSubmit}
            mode="contained"
            loading={updateMutation.isPending}
            style={{ flex: 1, marginBottom: 15, borderRadius: 10, padding: 1 }}
          >
            Salvar
          </Button>
        </View>
      </View>
    </FormProvider>
  )
}
