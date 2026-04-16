import { useAuth } from "@/auth/use-auth"
import { TRANSIT_ENTITY_TYPE, useBoolean, useBusTracking, useModal, useTransitInfo } from "@/hooks"
import { updateMyProfile } from "@/services/profile-service"
import { getNearbyStops } from "@/services/stop-service"
import { Nullable } from "@/types/app"
import { LatLng } from "@/types/latLng"
import { NearbyStop } from "@/types/nearby"
import { Profile } from "@/types/profiles"
import { Stop } from "@/types/stops"
import { BUS_LOCATION_ICON, STOP_LOCATION_ICON, USER_LOCATION_ICON } from "@/utils/map-icons"
import { THREE_SECONDS_MS } from "@/utils/times"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback, useEffect, useMemo } from "react"
import { ProgressBar } from "react-native-paper"
import { TourGuideZoneByPosition, useTourGuideController } from "rn-tourguide"
import { StopForm, StopInfo } from "../stops"
import { Dialog, LeafletMap, ThemedView } from "../ui"

export function AdminHome() {
  const transitInfo = useTransitInfo()
  const addingStop = useBoolean()
  const queryClient = useQueryClient()
  const modal = useModal<Nullable<Stop>>(null)

  const { profile, location } = useAuth()
  const { canStart, start, eventEmitter } = useTourGuideController()
  const { buses } = useBusTracking()

  const updateMutation = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (_, variables) => {
      queryClient.setQueryData<Nullable<Profile>>(["profile", profile?.id], (oldProfile) => {
        if (!oldProfile) return oldProfile

        return {
          ...oldProfile,
          tour_guide: {
            ...oldProfile.tour_guide,
            admin_home_tour: variables.tour_guide?.admin_home_tour ?? oldProfile.tour_guide?.admin_home_tour ?? true,
          },
        }
      })
    },
  })

  const { data: stopsData } = useQuery({
    queryKey: ["stops"],
    queryFn: () =>
      getNearbyStops({
        latitude: location?.coords.latitude || 0,
        longitude: location?.coords.longitude || 0,
      }),
    enabled: !!location?.coords.latitude && !!location?.coords.longitude,
  })

  const stops = useMemo(() => stopsData ?? [], [stopsData])

  useEffect(() => {
    if (!profile?.tour_guide?.admin_home_tour && canStart) {
      const timeout = setTimeout(() => {
        start()
      }, THREE_SECONDS_MS)

      return () => clearTimeout(timeout)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canStart, profile?.tour_guide?.admin_home_tour])

  const handleOnStopTour = useCallback(() => {
    if (!profile?.id) return

    updateMutation.mutate({
      id: profile.id,
      tour_guide: {
        admin_home_tour: true,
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

  const onMapPress = useCallback(
    ({ latitude, longitude }: LatLng) => {
      addingStop.setTrue()

      modal.openModal({
        id: "",
        name: "",
        latitude,
        longitude,
        created_at: new Date(),
      })

      addingStop.setFalse()
    },
    [addingStop, modal],
  )

  return (
    <ThemedView>
      <TourGuideZoneByPosition
        shape="rectangle"
        left={0}
        bottom={200}
        height="100%"
        width="100%"
        zone={1}
        text="Selecione uma parada para visualizar suas informações. Você também pode criar novas paradas pressionando diretamente no mapa no local desejado ou, se preferir, acessar a tela de gerenciamento para criar paradas, ônibus e rotas."
        isTourGuide
      />

      <LeafletMap
        userLocation={{
          latitude: location?.coords.latitude ?? 0,
          longitude: location?.coords.longitude ?? 0,
          title: "Minha Localização",
          icon: USER_LOCATION_ICON,
          type: "user",
        }}
        stops={stops.map((stop) => ({
          id: stop.id,
          latitude: stop.latitude,
          longitude: stop.longitude,
          title: stop.name,
          type: "stop",
          icon: STOP_LOCATION_ICON,
        }))}
        buses={buses.map((bus) => ({
          id: String(bus.id),
          latitude: bus.current_latitude || 0,
          longitude: bus.current_longitude || 0,
          title: bus.name,
          type: "bus",
          icon: BUS_LOCATION_ICON,
        }))}
        onLongPress={onMapPress}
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
        visible={modal.isModalOpen}
        onDismiss={modal.closeModal}
        title={modal.data?.id ? "Editar Parada" : "Nova Parada"}
        content={<StopForm stop={modal.data} onCloseForm={modal.closeModal} />}
      />

      {addingStop.value && (
        <ProgressBar indeterminate color="blue" style={{ position: "absolute", bottom: 10, left: 10, right: 10 }} />
      )}
    </ThemedView>
  )
}
