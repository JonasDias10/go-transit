import { Nullable } from "@/types/app"
import { useCallback, useEffect, useRef } from "react"

export function useDebouncedCallback<T>(callback: (value: T) => void, delay: number) {
  const callbackRef = useRef(callback)
  const timeoutRef = useRef<Nullable<ReturnType<typeof setTimeout>>>(null)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  const debouncedFn = useCallback(
    (value: T) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      timeoutRef.current = setTimeout(() => {
        callbackRef.current(value)
      }, delay)
    },
    [delay],
  )

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return debouncedFn
}
