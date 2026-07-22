import { Nullable } from "@/types/app"

export type BusLocationStatus = {
  lastConfirmedAt: Nullable<string>
  lastErrorAt: Nullable<number>
}

let status: BusLocationStatus = { lastConfirmedAt: null, lastErrorAt: null }
const listeners = new Set<VoidFunction>()

const notify = () => listeners.forEach((listener) => listener())

export const reportBusLocationConfirmed = (updatedAt: string): void => {
  status = { lastConfirmedAt: updatedAt, lastErrorAt: null }
  notify()
}

export const reportBusLocationError = (): void => {
  status = { ...status, lastErrorAt: Date.now() }
  notify()
}

export const getBusLocationStatus = (): BusLocationStatus => status

export const subscribeToBusLocationStatus = (listener: VoidFunction): VoidFunction => {
  listeners.add(listener)

  return () => listeners.delete(listener)
}
