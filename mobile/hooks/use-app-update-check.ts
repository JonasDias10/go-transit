import { useAuth } from "@/auth/use-auth"
import { getMinimumAppVersion } from "@/services/app-version-service"
import { isVersionOutdated } from "@/utils/version-utils"
import { useQuery } from "@tanstack/react-query"
import Constants from "expo-constants"
import { Platform } from "react-native"
import { useBoolean } from "./use-boolean"

export const useAppUpdateCheck = () => {
  const { authenticated } = useAuth()
  const dismissed = useBoolean()

  const platform = Platform.OS === "ios" ? "ios" : "android"

  const { data: versionConfig } = useQuery({
    queryKey: ["app-version", platform],
    queryFn: () => getMinimumAppVersion(platform),
    enabled: authenticated,
    staleTime: Infinity,
  })

  const currentVersion = Constants.expoConfig?.version

  const isUpdateRequired =
    !dismissed.value &&
    !!currentVersion &&
    !!versionConfig &&
    isVersionOutdated(currentVersion, versionConfig.minimum_version)

  return {
    isUpdateRequired,
    storeUrl: versionConfig?.store_url,
    dismiss: dismissed.setTrue,
  }
}
