import { Bus } from "@/types/buses"
import { RouteWithStartEnd } from "@/types/routes"
import { useCallback, useState } from "react"
import { View } from "react-native"
import { SelectBus } from "./select-bus"
import { SelectRoute } from "./select-route"

type Props = {
  onStartDriving: (route: RouteWithStartEnd, bus: Bus) => void
}

export function StartDriving({ onStartDriving }: Props) {
  const [step, setStep] = useState(1)
  const [route, setRoute] = useState<RouteWithStartEnd>()

  const handleSelectRoute = useCallback((route: RouteWithStartEnd) => {
    setRoute(route)
    setStep(2)
  }, [])

  const handleSelectBus = useCallback(
    (bus: Bus) => {
      if (!route) return

      onStartDriving(route, bus)
    },
    [onStartDriving, route],
  )

  return (
    <View style={{ padding: 0 }}>
      {step === 1 && <SelectRoute onSelectRoute={handleSelectRoute} />}
      {step === 2 && <SelectBus onSelectBus={handleSelectBus} />}
    </View>
  )
}
