import { Nullable } from "@/types/app"
import { ONE_SECOND_MS } from "@/utils/times"
import { useEffect, useState } from "react"

export const useElapsedSeconds = (since: Nullable<Date | string>): Nullable<number> => {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), ONE_SECOND_MS)

    return () => clearInterval(interval)
  }, [])

  if (!since) return null

  return Math.max(0, Math.floor((now - new Date(since).getTime()) / 1000))
}
