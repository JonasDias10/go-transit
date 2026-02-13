import { Nullable } from "@/types/app"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useBoolean } from "./use-boolean"

export const useModal = <T>(initial: Nullable<T> = null) => {
  const alreadyInit = useRef(false)

  const [data, setData] = useState<Nullable<T>>()

  const modal = useBoolean()

  const open = useCallback((controller: typeof modal, value: Nullable<T>) => {
    setData(value)
    controller.setTrue()
  }, [])

  const close = useCallback((controller: typeof modal) => {
    setData(null)
    controller.setFalse()
  }, [])

  useEffect(() => {
    if (initial && !alreadyInit.current) {
      open(modal, initial)
      alreadyInit.current = true
    }

    return () => {
      alreadyInit.current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial])

  return useMemo(
    () => ({
      data,
      isModalOpen: modal.value,
      openModal: (data: Nullable<T> = null) => open(modal, data),
      closeModal: () => close(modal),
    }),
    [data, modal, open, close],
  )
}
