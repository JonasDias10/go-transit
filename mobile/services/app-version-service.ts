import { supabase } from "@/lib/supabase"
import { Nullable } from "@/types/app"

export type AppVersionConfig = {
  minimum_version: string
  store_url: string
}

type Platform = "ios" | "android"

export const getMinimumAppVersion = async (platform: Platform): Promise<Nullable<AppVersionConfig>> => {
  try {
    const { data, error } = await supabase
      .from("app_versions")
      .select("minimum_version, store_url")
      .eq("platform", platform)
      .maybeSingle()

    if (error) throw error

    return data
  } catch (error) {
    console.error("Error fetching minimum app version:", error)
    return null
  }
}
