import { fetchOSRMRoute, RouteResponseWithSource } from "@/services/osrm-service"
import { LatLng } from "@/types/latLng"
import { useMutation } from "@tanstack/react-query"
import { useCallback, useMemo, useState } from "react"

export type JourneyRoute = {
  begin: LatLng
  end: LatLng
  profile?: "car" | "bike" | "foot"
}

const EMPTY_ROUTE: RouteResponseWithSource = { route: [], durationInSeconds: 0, source: "osrm" }

export const useRouteTracker = () => {
  const [trackRoute, setTrackRoute] = useState<RouteResponseWithSource>(EMPTY_ROUTE)

  const fetchRouteMutation = useMutation({
    mutationFn: fetchOSRMRoute,
    onSuccess: (data) => setTrackRoute(data),
    onError: () => setTrackRoute(EMPTY_ROUTE),
  })

  const onFetchRoute = useCallback(
    ({ begin, end, profile }: JourneyRoute) => {
      fetchRouteMutation.mutate({ begin, end, profile })
    },
    [fetchRouteMutation],
  )

  const onClearRoute = useCallback(() => {
    setTrackRoute(EMPTY_ROUTE)
  }, [])

  return useMemo(
    () => ({
      trackRoute,
      routeSource: trackRoute.source,
      onFetchRoute,
      onClearRoute,
    }),
    [trackRoute, onFetchRoute, onClearRoute],
  )
}
