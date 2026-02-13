import { useEffect, useState } from "react"

type Props<T> = {
  value: T
  delay: number
}

/**
 * Custom hook to debounce a value after a specified delay.
 *
 * @param value - The value to be debounced.
 * @param delay - The delay in milliseconds before updating the debounced value.
 * @returns The debounced value.
 */
export function useDebounce<T>({ value, delay = 100 }: Props<T>): T {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay)

    return () => clearTimeout(handler)
  }, [value, delay])

  return debouncedValue
}
