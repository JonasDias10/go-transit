import { useModal } from "@/hooks"
import { deleteStop, saveStop } from "@/services/stop-service"
import { Nullable } from "@/types/app"
import { Stop } from "@/types/stops"
import { yupResolver } from "@hookform/resolvers/yup"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { View } from "react-native"
import { Button, IconButton, Text } from "react-native-paper"
import Toast from "react-native-toast-message"
import * as Yup from "yup"
import { FormProvider, RHFField } from "../form"
import { Dialog } from "../ui"

const StopSchema = Yup.object().shape({
  name: Yup.string()
    .max(100, "Máximo de 100 caracteres")
    .min(2, "Mínimo de 2 caracteres")
    .required("Campo obrigatório"),
  latitude: Yup.number()
    .typeError("Apenas números")
    .required("Campo obrigatório")
    .min(-90, "Latitude mínima é -90")
    .max(90, "Latitude máxima é 90"),
  longitude: Yup.number()
    .typeError("Apenas números")
    .required("Campo obrigatório")
    .min(-180, "Longitude mínima é -180")
    .max(180, "Longitude máxima é 180"),
})

type Props = {
  stop?: Nullable<Stop>
  onCloseForm: VoidFunction
}

export function StopForm({ stop, onCloseForm }: Props) {
  const modal = useModal<Stop>()

  const queryClient = useQueryClient()

  const saveMutation = useMutation({
    mutationFn: saveStop,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stops"], exact: false })

      Toast.show({
        type: "success",
        text1: "Parada salva com sucesso!",
      })
      onCloseForm()
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Erro ao salvar a parada.",
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteStop,
    onSuccess: () => {
      modal.closeModal()

      queryClient.invalidateQueries({ queryKey: ["stops"], exact: false })

      Toast.show({
        type: "success",
        text1: "Parada excluída com sucesso!",
      })

      onCloseForm()
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Erro ao excluir a parada.",
      })
    },
  })

  const methods = useForm({
    resolver: yupResolver(StopSchema),
    defaultValues: {
      name: stop?.name || "",
      latitude: stop?.latitude || 0,
      longitude: stop?.longitude || 0,
    },
    mode: "onChange",
  })

  const { handleSubmit } = methods

  const onSubmit = handleSubmit((data) => {
    saveMutation.mutate({
      id: stop?.id,
      name: data.name,
      latitude: data.latitude,
      longitude: data.longitude,
    })
  })

  const handleDeleteStop = () => {
    if (!stop?.id) return

    deleteMutation.mutate(stop.id)
  }

  return (
    <FormProvider methods={methods}>
      <View style={{ marginTop: 10, gap: 10 }}>
        <RHFField name="name" label="Título" />

        <RHFField name="latitude" type="numeric" label="Latitude" />

        <RHFField name="longitude" type="numeric" label="Longitude" />

        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 2, marginTop: 10 }}>
          {stop?.id && <IconButton icon="delete" mode="contained" onPress={() => modal.openModal()} />}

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
            loading={saveMutation.isPending}
            style={{ flex: 1, marginBottom: 15, borderRadius: 10, padding: 1 }}
          >
            Salvar
          </Button>
        </View>
      </View>

      <Dialog
        visible={modal.isModalOpen}
        onDismiss={modal.closeModal}
        title="Excluir Parada"
        content={<Text>Tem certeza que deseja excluir essa parada?</Text>}
        actions={[
          {
            label: "Cancelar",
            onPress: modal.closeModal,
            mode: "outlined",
          },
          {
            label: "Excluir",
            onPress: handleDeleteStop,
            isLoading: deleteMutation.isPending,
            mode: "contained",
          },
        ]}
      />
    </FormProvider>
  )
}
