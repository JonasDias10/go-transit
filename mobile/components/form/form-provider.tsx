import { FieldValues, FormProvider as RHFormProvider, UseFormReturn } from "react-hook-form"

type Props<T extends FieldValues = FieldValues> = {
  children: React.ReactNode
  methods: UseFormReturn<T>
}

export const FormProvider = <T extends FieldValues>({ children, methods }: Props<T>) => {
  return <RHFormProvider {...methods}>{children}</RHFormProvider>
}
