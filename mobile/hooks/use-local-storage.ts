import { getAsyncStorage, removeAsyncStorage, setAsyncStorage } from "@/services/local-storage-service"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

type LocalStorageParams<T> = {
  key: string
  defaultValue: T
}

export const useLocalStorage = <T>({ key, defaultValue }: LocalStorageParams<T>) => {
  const queryClient = useQueryClient()

  const query = useQuery<T>({
    queryKey: [key],
    queryFn: async () => {
      const stored = await getAsyncStorage(key)

      if (!stored) return defaultValue

      try {
        return JSON.parse(stored) as T
      } catch {
        return defaultValue
      }
    },
    staleTime: Infinity,
  })

  const mutation = useMutation({
    mutationFn: async (newValue: T) => {
      await setAsyncStorage(key, JSON.stringify(newValue))
      return newValue
    },
    onMutate: async (newValue) => {
      await queryClient.cancelQueries({ queryKey: [key] })

      const previousValue = queryClient.getQueryData<T>([key])

      queryClient.setQueryData<T>([key], newValue)

      return { previousValue }
    },
    onError: (_err, _newValue, context) => {
      if (context?.previousValue !== undefined) {
        queryClient.setQueryData([key], context.previousValue)
      }
    },
  })

  const remove = useMutation({
    mutationFn: async () => {
      await removeAsyncStorage(key)
    },
    onSuccess: () => {
      queryClient.setQueryData<T>([key], defaultValue)
    },
  })

  return {
    value: query.data ?? defaultValue,
    isLoading: query.isLoading,
    isUpdating: mutation.isPending,
    setValue: mutation.mutate,
    removeValue: remove.mutate,
  }
}
