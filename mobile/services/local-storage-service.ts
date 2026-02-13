import AsyncStorage from "@react-native-async-storage/async-storage"

const STORAGE_PREFIX = "@go-transit:"

export const getAsyncStorage = async (key: string) => {
  return AsyncStorage.getItem(`${STORAGE_PREFIX}${key}`)
}

export const setAsyncStorage = async (key: string, value: string) => {
  await AsyncStorage.setItem(`${STORAGE_PREFIX}${key}`, value)
}

export const removeAsyncStorage = async (key: string) => {
  await AsyncStorage.removeItem(`${STORAGE_PREFIX}${key}`)
}

export const clearAsyncStorage = async () => {
  await AsyncStorage.clear()
}

export const multiGet = async (keys: string[]) => {
  return AsyncStorage.multiGet(keys.map((key) => `${STORAGE_PREFIX}${key}`))
}
