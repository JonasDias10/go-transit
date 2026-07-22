import { supabase } from "@/lib/supabase"
import Constants from "expo-constants"
import * as Device from "expo-device"
import * as Notifications from "expo-notifications"
import { Platform } from "react-native"

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

export const registerForPushNotifications = async (userId: string): Promise<void> => {
  // iOS Simulator has no push support at all; Android emulators with Google Play do (via FCM).
  if (Platform.OS === "ios" && !Device.isDevice) return

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.DEFAULT,
    })
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync()

  let finalStatus = existingStatus

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync()
    finalStatus = status
  }

  if (finalStatus !== "granted") return

  const projectId = Constants.expoConfig?.extra?.eas?.projectId

  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId })

  const { error } = await supabase.from("push_tokens").upsert(
    { user_id: userId, token },
    {
      onConflict: "user_id,token",
      ignoreDuplicates: true,
    },
  )

  if (error) throw error
}
