import { useTheme } from "@/hooks"
import { getRouteById, saveRoute } from "@/services/route-service"
import { Bus } from "@/types/buses"
import { Stop } from "@/types/stops"
import { fTime } from "@/utils/format-time"
import { yupResolver } from "@hookform/resolvers/yup"
import { useMutation, useQuery } from "@tanstack/react-query"
import { useLocalSearchParams, useRouter } from "expo-router"
import { useCallback, useMemo, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { ScrollView, View } from "react-native"
import { Button, SegmentedButtons } from "react-native-paper"
import Toast from "react-native-toast-message"
import * as Yup from "yup"
import { FormProvider } from "../form"
import { Loading } from "../ui"
import { FourStep } from "./steps/four"
import { OneStep } from "./steps/one"
import { ThreeStep } from "./steps/three"
import { TwoStep } from "./steps/two"

const STEPS = {
  BEGIN: "details",
  STOPS: "stops",
  BUSES: "buses",
  SCHEDULES: "schedules",
} as const

type Step = (typeof STEPS)[keyof typeof STEPS]

type SegmentedProps = { hasError: boolean; isActive: boolean }

const RouteSchema = Yup.object().shape({
  name: Yup.string().max(100, "Máximo de 100 caracteres").required("Campo obrigatório"),
  buses: Yup.array()
    .of(
      Yup.object().shape({
        id: Yup.string().required(),
        name: Yup.string().required(),
      }),
    )
    .min(1, "Adicione ao menos um ônibus")
    .required("Campo obrigatório"),
  stops: Yup.array()
    .of(
      Yup.object().shape({
        id: Yup.string().required(),
        name: Yup.string().required(),
        orderInRoute: Yup.number().required(),
      }),
    )
    .min(2, "Adicione ao menos duas paradas")
    .required("Campo obrigatório"),
  schedules: Yup.array()
    .of(
      Yup.object().shape({
        id: Yup.string().notRequired(),
        bus_id: Yup.string().required("Campo obrigatório"),
        stop_id: Yup.string().required("Campo obrigatório"),
        scheduled_time: Yup.string()
          .required("Campo obrigatório")
          .matches(/^([01]\d|2[0-3]):([0-5]\d)$/, "O horário deve estar no formato HH:mm"),
      }),
    )
    .required("Campo obrigatório")
    .test("all-combinations", "Adicione horários para todas as combinações de ônibus e paradas", (value, context) => {
      const { buses, stops } = context.parent

      if (!buses || !stops) return true

      return buses.every((bus: Bus) =>
        stops.every((stop: Stop) =>
          value?.some(
            (s) => s.bus_id === bus.id && s.stop_id === stop.id && /^([01]\d|2[0-3]):([0-5]\d)$/.test(s.scheduled_time),
          ),
        ),
      )
    }),
})

const STEP_VALIDATION: Record<Step, keyof typeof RouteSchema.fields> = {
  [STEPS.BEGIN]: "name",
  [STEPS.BUSES]: "buses",
  [STEPS.STOPS]: "stops",
  [STEPS.SCHEDULES]: "schedules",
}

export function RouteEditor() {
  const { id } = useLocalSearchParams()

  const { theme } = useTheme()
  const { replace } = useRouter()

  const [step, setStep] = useState<Step>(STEPS.BEGIN)

  const { data: routeData, isLoading: loadingRoute } = useQuery({
    queryKey: ["route", id],
    queryFn: () => getRouteById(String(id)),
    enabled: !!id,
  })

  const saveMutation = useMutation({
    mutationFn: saveRoute,
    onSuccess: () => {
      Toast.show({
        type: "success",
        text1: "Rota salva com sucesso!",
      })

      replace("/routes")
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Erro ao salvar a rota. Tente novamente.",
      })
    },
  })

  const defaultValues = useMemo(
    () => ({
      name: routeData?.name || "",
      buses: routeData?.buses?.map((bus) => ({ id: bus.id, name: bus.name })) || [],
      stops:
        routeData?.stops.map((stop) => ({ id: stop.id, name: stop.name, orderInRoute: stop.order_in_route })) || [],
      schedules:
        routeData?.schedules.map((s) => ({
          id: s.id,
          bus_id: s.bus_id,
          stop_id: s.stop_id,
          scheduled_time: fTime(s.scheduled_time),
        })) || [],
    }),
    [routeData],
  )

  const methods = useForm({
    resolver: yupResolver(RouteSchema),
    defaultValues,
    values: defaultValues,
    mode: "onChange",
  })

  const getSegmentBackgroundColor = useCallback(
    ({ hasError, isActive }: SegmentedProps) => {
      if (hasError) return theme.colors.errorContainer
      if (isActive) return theme.colors.primaryContainer
      return theme.colors.surface
    },
    [theme.colors],
  )

  const { handleSubmit, formState, trigger, control } = methods

  const onSubmit = handleSubmit((data) => {
    saveMutation.mutate({
      id: routeData?.id,
      name: data.name,
      buses: data.buses.map((bus) => bus.id),
      stops: data.stops.map((stop) => ({ id: stop.id, stop_id: stop.id, order_in_route: stop.orderInRoute })),
      schedules: data.schedules.map((s) => ({
        id: s.id ?? undefined,
        bus_id: s.bus_id,
        stop_id: s.stop_id,
        scheduled_time: s.scheduled_time,
      })),
    })
  })

  const onStepChange = useCallback(
    async (newStep: Step) => {
      const fieldToValidate = STEP_VALIDATION[step]

      await trigger(fieldToValidate)

      setStep(newStep)
    },
    [step, trigger],
  )

  const buses = useWatch({ name: "buses", control: control })
  const stops = useWatch({ name: "stops", control: control })

  const { busesCount, stopsCount } = useMemo(
    () => ({
      busesCount: buses?.length || 0,
      stopsCount: stops?.length || 0,
    }),
    [buses, stops],
  )

  if (loadingRoute) return <Loading />

  return (
    <View style={{ padding: 15 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <SegmentedButtons
          value={step}
          onValueChange={onStepChange}
          buttons={[
            {
              value: STEPS.BEGIN,
              label: "Início",
              icon: "home",
              style: {
                borderTopLeftRadius: 6,
                borderBottomLeftRadius: 6,
                backgroundColor: getSegmentBackgroundColor({
                  hasError: !!formState.errors.name,
                  isActive: step === STEPS.BEGIN,
                }),
              },
            },
            {
              value: STEPS.BUSES,
              label: `Ônibus (${busesCount})`,
              icon: "bus",
              style: {
                borderRadius: 0,
                backgroundColor: getSegmentBackgroundColor({
                  hasError: !!formState.errors.buses,
                  isActive: step === STEPS.BUSES,
                }),
              },
            },
            {
              value: STEPS.STOPS,
              label: `Paradas (${stopsCount})`,
              icon: "map-marker",
              style: {
                borderRadius: 0,
                backgroundColor: getSegmentBackgroundColor({
                  hasError: !!formState.errors.stops,
                  isActive: step === STEPS.STOPS,
                }),
              },
            },
            {
              value: STEPS.SCHEDULES,
              label: "Horários",
              icon: "clock",
              style: {
                borderTopRightRadius: 6,
                borderBottomRightRadius: 6,
                backgroundColor: getSegmentBackgroundColor({
                  hasError: !!formState.errors.schedules,
                  isActive: step === STEPS.SCHEDULES,
                }),
              },
            },
          ]}
          style={{ marginBottom: 15, borderRadius: 6 }}
        />
      </ScrollView>

      <FormProvider methods={methods}>
        {step === STEPS.BEGIN && <OneStep />}
        {step === STEPS.BUSES && <TwoStep />}
        {step === STEPS.STOPS && <ThreeStep />}
        {step === STEPS.SCHEDULES && <FourStep />}

        <View style={{ marginTop: 20 }}>
          <Button mode="contained" onPress={onSubmit} loading={saveMutation.isPending} style={{ borderRadius: 10 }}>
            Salvar
          </Button>
        </View>
      </FormProvider>
    </View>
  )
}
