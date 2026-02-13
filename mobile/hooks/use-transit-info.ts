import { Nullable } from "@/types/app"
import { NearbyBus, NearbyStop } from "@/types/nearby"
import { useCallback, useState } from "react"

export const TRANSIT_ENTITY_TYPE = {
  STOP: "stop",
  BUS: "bus",
} as const

type TransitType = (typeof TRANSIT_ENTITY_TYPE)[keyof typeof TRANSIT_ENTITY_TYPE]

type TransitEntity = { type: TransitType; data: NearbyStop } | { type: TransitType; data: NearbyBus }

type TransitInfoState = {
  open: boolean
  entity: Nullable<TransitEntity>
}

export const useTransitInfo = () => {
  const [state, setState] = useState<TransitInfoState>({
    open: false,
    entity: null,
  })

  const openStopInfo = useCallback((stop: NearbyStop) => {
    setState({ open: true, entity: { type: TRANSIT_ENTITY_TYPE.STOP, data: stop } })
  }, [])

  const openBusInfo = useCallback((bus: NearbyBus) => {
    setState({ open: true, entity: { type: TRANSIT_ENTITY_TYPE.BUS, data: bus } })
  }, [])

  const closeInfo = useCallback(() => {
    setState({ open: false, entity: null })
  }, [])

  return {
    isOpen: state.open,
    entity: state.entity,
    openStopInfo,
    openBusInfo,
    closeInfo,
  }
}
