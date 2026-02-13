import { useModal } from "@/hooks"
import { deleteBus, saveBus } from "@/services/bus-service"
import { Nullable } from "@/types/app"
import { Bus } from "@/types/buses"
import { yupResolver } from "@hookform/resolvers/yup"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { ScrollView, View } from "react-native"
import { Button, IconButton, Text } from "react-native-paper"
import Toast from "react-native-toast-message"
import * as Yup from "yup"
import { FormProvider, RHFField } from "../form"
import { Dialog } from "../ui"

const BusSchema = Yup.object().shape({
  name: Yup.string().max(100, "Máximo de 100 caracteres").required("Campo obrigatório"),
  seats: Yup.number().typeError("Apenas números").required("O campo de assentos é obrigatório"),
  licensePlate: Yup.string().required("A placa é obrigatória"),
})

type Props = {
  bus?: Nullable<Bus>
  onCloseForm: VoidFunction
}

export function BusForm({ bus, onCloseForm }: Props) {
  const queryClient = useQueryClient()

  const modal = useModal<Bus>()

  const saveMutation = useMutation({
    mutationFn: saveBus,
    onSuccess: () => {
      Toast.show({
        type: "success",
        text1: "Ônibus salvo com sucesso!",
      })

      queryClient.invalidateQueries({ queryKey: ["buses"], exact: false })
      onCloseForm()
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Erro ao salvar o ônibus. Tente novamente.",
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteBus,
    onSuccess: () => {
      modal.closeModal()

      queryClient.invalidateQueries({ queryKey: ["buses"], exact: false })

      onCloseForm()

      Toast.show({
        type: "success",
        text1: "Ônibus deletado com sucesso!",
      })
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Erro ao deletar o ônibus. Tente novamente.",
      })
    },
  })

  const methods = useForm({
    resolver: yupResolver(BusSchema),
    defaultValues: {
      name: bus?.name || "",
      seats: bus?.seats || 0,
      licensePlate: bus?.license_plate || "",
    },
    mode: "onChange",
  })

  const { handleSubmit } = methods

  const onSubmit = handleSubmit((data) => {
    saveMutation.mutate({
      id: bus?.id,
      name: data.name,
      seats: data.seats,
      license_plate: data.licensePlate,
    })
  })

  const handleDeleteBus = () => {
    if (!bus?.id) return

    deleteMutation.mutate(bus.id)
  }

  return (
    <ScrollView style={{ maxHeight: 500 }}>
      <FormProvider methods={methods}>
        <View style={{ marginBottom: 10, gap: 4 }}>
          <RHFField name="name" label="Nome" />

          <RHFField name="seats" type="numeric" label="Assentos" />

          <RHFField name="licensePlate" label="Placa" />
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 2 }}>
          {bus?.id && <IconButton icon="delete" mode="contained" onPress={() => modal.openModal(bus)} />}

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
      </FormProvider>

      <Dialog
        visible={modal.isModalOpen}
        onDismiss={modal.closeModal}
        title="Excluir Ônibus"
        content={<Text>Tem certeza que deseja excluir esse ônibus?</Text>}
        actions={[
          {
            label: "Cancelar",
            onPress: modal.closeModal,
            mode: "outlined",
          },
          {
            label: "Excluir",
            onPress: handleDeleteBus,
            isLoading: deleteMutation.isPending,
            mode: "contained",
          },
        ]}
      />
    </ScrollView>
  )
}
