export type Nullable<T> = T | null

export type Optional<T> = T | undefined

export type NullableAndOptional<T> = T | null | undefined

export type PromiseFn<R> = () => Promise<R>

export type ChildrenProps = {
  children: React.ReactNode
}

export type PageParams = {
  pageParam: Nullable<string>
}
