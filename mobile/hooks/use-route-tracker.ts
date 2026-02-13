import { fetchOSRMRoute } from "@/services/osrm-service"
import { LatLng } from "@/types/latLng"
import { RouteResponse } from "@/types/osm"
import { useMutation } from "@tanstack/react-query"
import { useCallback, useMemo, useState } from "react"

export type JourneyRoute = {
  begin: LatLng
  end: LatLng
  profile?: "car" | "bike" | "foot"
}

export const useRouteTracker = () => {
  const [trackRoute, setTrackRoute] = useState<RouteResponse>({ route: [], durationInSeconds: 0 })

  const fetchRouteMutation = useMutation({
    mutationFn: fetchOSRMRoute,
    onSuccess: (data) => setTrackRoute(data),
    onError: () => setTrackRoute({ route: [], durationInSeconds: 0 }),
  })

  const onFetchRoute = useCallback(
    ({ begin, end, profile }: JourneyRoute) => {
      fetchRouteMutation.mutate({ begin, end, profile })
    },
    [fetchRouteMutation],
  )

  const onClearRoute = useCallback(() => {
    setTrackRoute({ route: [], durationInSeconds: 0 })
  }, [])

  return useMemo(
    () => ({
      trackRoute,
      onFetchRoute,
      onClearRoute,
    }),
    [trackRoute, onFetchRoute, onClearRoute],
  )
}
