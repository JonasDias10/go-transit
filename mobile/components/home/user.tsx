import { useAuth } from "@/auth/use-auth"
import { TRANSIT_ENTITY_TYPE, useBusTracking, useRouteTracker, useTransitInfo } from "@/hooks"
import { updateMyProfile } from "@/services/profile-service"
import { getNearbyStops } from "@/services/stop-service"
import { Nullable } from "@/types/app"
import { NearbyBus, NearbyStop } from "@/types/nearby"
import { Profile } from "@/types/profiles"
import { BUS_LOCATION_ICON, STOP_LOCATION_ICON, USER_LOCATION_ICON } from "@/utils/map-icons"
import { THREE_SECONDS_MS } from "@/utils/times"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback, useEffect, useMemo } from "react"
import { TourGuideZoneByPosition, useTourGuideController } from "rn-tourguide"
import { BusInfo } from "../buses"
import { StopInfo, TransitStopSearcher } from "../stops"
import { LeafletMap, ThemedView } from "../ui"

export function UserHome() {
  const { profile } = useAuth()

  const transitInfo = useTransitInfo()
  const queryClient = useQueryClient()

  const { start, eventEmitter, canStart } = useTourGuideController()
  const { onClearRoute, onFetchRoute, trackRoute } = useRouteTracker()
  const { buses, location } = useBusTracking()

  const updateMutation = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (_, variables) => {
      queryClient.setQueryData<Nullable<Profile>>(["profile", profile?.id], (oldProfile) => {
        if (!oldProfile) return oldProfile

        return {
          ...oldProfile,
          tour_guide: {
            ...oldProfile.tour_guide,
            user_home_tour: variables.tour_guide?.user_home_tour ?? oldProfile.tour_guide?.user_home_tour ?? true,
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
    enabled: !!location?.coords?.latitude && !!location?.coords?.longitude,
  })

  useEffect(() => {
    if (!profile?.tour_guide?.user_home_tour && canStart) {
      const timeout = setTimeout(() => {
        start()
      }, THREE_SECONDS_MS)

      return () => clearTimeout(timeout)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canStart, profile?.tour_guide?.user_home_tour])

  const handleOnStopTour = useCallback(() => {
    if (!profile?.id) return

    updateMutation.mutate({
      id: profile.id,
      tour_guide: {
        user_home_tour: true,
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

  const onPresBusMarker = useCallback(
    (busId: string) => {
      const bus = buses.find((busItem) => String(busItem.id) === busId)

      if (bus) transitInfo.openBusInfo(bus)
    },
    [buses, transitInfo],
  )

  const stops = useMemo(() => stopsData ?? [], [stopsData])

  const onPresStopMarker = useCallback(
    (stopId: string) => {
      const stop = stops.find((stopItem) => stopItem.id === stopId)

      if (stop) transitInfo.openStopInfo(stop)
    },
    [stops, transitInfo],
  )

  return (
    <ThemedView style={{ flex: 1, backgroundColor: "red" }}>
      <TourGuideZoneByPosition
        shape="rectangle"
        top={100}
        left={0}
        height={60}
        width="100%"
        zone={1}
        text="Busque um destino e selecione para ver o melhor trajeto até ele."
        isTourGuide
      />

      <TourGuideZoneByPosition
        shape="rectangle"
        left={0}
        bottom={200}
        height="100%"
        width="100%"
        zone={2}
        text="Selecione paradas ou ônibus para ver suas informações e até mesmo favoritá-los."
        isTourGuide
      />

      <LeafletMap
        userLocation={{
          latitude: location?.coords.latitude || 0,
          longitude: location?.coords.longitude || 0,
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
        buses={buses.map((bus) => ({
          id: String(bus.id),
          latitude: bus.current_latitude || 0,
          longitude: bus.current_longitude || 0,
          title: bus.name,
          type: "bus",
          icon: BUS_LOCATION_ICON,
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
          } else if (marker.type === "bus") {
            onPresBusMarker(String(marker.id))
          }
        }}
      />

      <TransitStopSearcher
        stops={stops}
        onClearRoute={onClearRoute}
        onFetchRoute={onFetchRoute}
        userLocation={location}
      />

      {transitInfo.entity?.type === TRANSIT_ENTITY_TYPE.STOP && (
        <StopInfo
          open={transitInfo.isOpen}
          stop={transitInfo.entity.data as NearbyStop}
          onDismiss={transitInfo.closeInfo}
        />
      )}

      {transitInfo.entity?.type === TRANSIT_ENTITY_TYPE.BUS && (
        <BusInfo
          open={transitInfo.isOpen}
          bus={transitInfo.entity.data as NearbyBus}
          onDismiss={transitInfo.closeInfo}
        />
      )}
    </ThemedView>
  )
}
