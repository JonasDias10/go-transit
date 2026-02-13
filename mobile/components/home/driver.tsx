import { useAuth } from "@/auth/use-auth"
import { TRANSIT_ENTITY_TYPE, useDriveSession, useTransitInfo } from "@/hooks"
import { updateMyProfile } from "@/services/profile-service"
import { getNearbyStops } from "@/services/stop-service"
import { Nullable } from "@/types/app"
import { NearbyStop } from "@/types/nearby"
import { Profile } from "@/types/profiles"
import { STOP_LOCATION_ICON, USER_LOCATION_ICON } from "@/utils/map-icons"
import { THREE_SECONDS_MS } from "@/utils/times"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback, useEffect, useMemo } from "react"
import { Text } from "react-native-paper"
import { TourGuideZoneByPosition, useTourGuideController } from "rn-tourguide"
import { RouteInfo, StartDriving } from "../driver"
import { StopInfo } from "../stops"
import { Dialog, LeafletMap, ThemedView } from "../ui"

export function DriverHome() {
  const { profile } = useAuth()

  const { start, eventEmitter, canStart } = useTourGuideController()

  const transitInfo = useTransitInfo()
  const queryClient = useQueryClient()

  const updateMutation = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (_, variables) => {
      queryClient.setQueryData<Nullable<Profile>>(["profile", profile?.id], (oldProfile) => {
        if (!oldProfile) return oldProfile

        return {
          ...oldProfile,
          tour_guide: {
            ...oldProfile.tour_guide,
            driver_home_tour: variables.tour_guide?.driver_home_tour ?? oldProfile.tour_guide?.driver_home_tour ?? true,
          },
        }
      })
    },
  })

  const {
    location,
    isSessionInProgress,
    onStartDriving,
    onStopRoute,
    selectedData,
    startModal,
    stopModal,
    toggleDriveSession,
    isStoppingRoute,
    trackRoute,
  } = useDriveSession()

  const { data: stopsData } = useQuery({
    queryKey: ["stops"],
    queryFn: () =>
      getNearbyStops({
        latitude: location?.coords.latitude || 0,
        longitude: location?.coords.longitude || 0,
      }),
    enabled: !!location?.coords?.latitude && !!location?.coords?.longitude,
  })

  const stops = useMemo(() => stopsData ?? [], [stopsData])

  useEffect(() => {
    if (profile?.tour_guide?.driver_home_tour && canStart) {
      const timeout = setTimeout(() => {
        start()
      }, THREE_SECONDS_MS)

      return () => clearTimeout(timeout)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.tour_guide?.driver_home_tour, canStart])

  const handleOnStopTour = useCallback(() => {
    if (!profile?.id) return

    updateMutation.mutate({
      id: profile.id,
      tour_guide: {
        driver_home_tour: true,
      },
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id])

  useEffect(() => {
    eventEmitter?.on("stop", handleOnStopTour)

    return () => {
      eventEmitter?.off("stop", handleOnStopTour)
    }
  }, [eventEmitter, handleOnStopTour])

  const onPresStopMarker = useCallback(
    (stopId: string) => {
      const stop = stops.find((stopItem) => stopItem.id === stopId)

      if (stop) transitInfo.openStopInfo(stop)
    },
    [stops, transitInfo],
  )

  return (
    <ThemedView>
      <TourGuideZoneByPosition
        shape="rectangle"
        left={0}
        bottom={-50}
        height="10%"
        width="100%"
        zone={1}
        text="Clique aqui para iniciar uma nova rota. Em seguida, você poderá selecionar o trajeto desejado e o ônibus correspondente para começar a viagem."
        isTourGuide
      />

      <TourGuideZoneByPosition
        shape="rectangle"
        left={0}
        bottom={200}
        height="100%"
        width="100%"
        zone={2}
        text="Após o início, o mapa exibirá o trajeto selecionado. Durante a viagem, você poderá atualizar o número de passageiros no veículo conforme necessário. Para encerrar, clique no botão 'Finalizar Viagem' ao concluir o percurso."
        isTourGuide
      />

      <LeafletMap
        zoomControlPosition="topleft"
        userLocation={{
          latitude: location?.coords.latitude ?? 0,
          longitude: location?.coords.longitude ?? 0,
          title: "Minha Localização",
          icon: USER_LOCATION_ICON,
          type: "user",
        }}
        stops={stops.map((stop) => ({
          id: String(stop.id),
          latitude: stop.latitude,
          longitude: stop.longitude,
          title: stop.name,
          type: "stop",
          icon: STOP_LOCATION_ICON,
        }))}
        polylines={[
          {
            coordinates: trackRoute.route ?? [],
            weight: 2,
            color: "red",
          },
        ]}
        onMarkerClick={(marker) => {
          if (marker.type === "stop") {
            onPresStopMarker(String(marker.id))
          }
        }}
        zoomControlTopAlignment={10}
      />

      {transitInfo.entity?.type === TRANSIT_ENTITY_TYPE.STOP && (
        <StopInfo
          open={transitInfo.isOpen}
          stop={transitInfo.entity.data as NearbyStop}
          onDismiss={transitInfo.closeInfo}
        />
      )}

      <Dialog
        visible={startModal.isModalOpen}
        title="Iniciar Rota"
        onDismiss={startModal.closeModal}
        content={<StartDriving onStartDriving={onStartDriving} />}
      />

      <Dialog
        visible={stopModal.isModalOpen}
        title="Finalizar Viagem"
        onDismiss={stopModal.closeModal}
        content={<Text>Tem certeza que deseja finalizar a rota?</Text>}
        actions={[
          {
            label: "Cancelar",
            mode: "outlined",
            onPress: stopModal.closeModal,
          },
          {
            label: "Confirmar",
            mode: "contained",
            onPress: onStopRoute,
            isLoading: isStoppingRoute,
          },
        ]}
      />

      <RouteInfo
        isSessionInProgress={isSessionInProgress}
        toggleDriveSession={toggleDriveSession}
        selectedData={selectedData}
        isStoppingRoute={isStoppingRoute}
        durationInSeconds={trackRoute.durationInSeconds}
      />
    </ThemedView>
  )
}
