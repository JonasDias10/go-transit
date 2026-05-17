import { Ionicons } from "@expo/vector-icons"
import { StyleProp, ViewStyle } from "react-native"
import { BaseToast, ErrorToast, SuccessToast, ToastProps } from "react-native-toast-message"

const commonToastStyle: StyleProp<ViewStyle> = {
  borderLeftWidth: 10,
  width: "95%",
  minHeight: 60,
}

export const toastConfig = {
  success: (props: ToastProps) => (
    <SuccessToast
      {...props}
      style={{ borderLeftColor: "#02A676", ...commonToastStyle }}
      text1Style={{ fontSize: 14 }}
      text1NumberOfLines={0}
      renderLeadingIcon={() => (
        <Ionicons
          name="checkmark-circle"
          style={{ marginVertical: "auto", marginLeft: 10 }}
          size={24}
          color="#02A676"
        />
      )}
    />
  ),
  error: (props: ToastProps) => (
    <ErrorToast
      {...props}
      style={{ borderLeftColor: "#F44336", ...commonToastStyle }}
      text1Style={{ fontSize: 14 }}
      text1NumberOfLines={0}
      renderLeadingIcon={() => (
        <Ionicons name="close-circle" style={{ marginVertical: "auto", marginLeft: 10 }} size={24} color="#F44336" />
      )}
    />
  ),
  info: (props: ToastProps) => (
    <BaseToast
      {...props}
      style={{ borderLeftColor: "#22BABB", ...commonToastStyle }}
      text1Style={{ fontSize: 14 }}
      text1NumberOfLines={0}
      renderLeadingIcon={() => (
        <Ionicons
          name="information-circle"
          style={{ marginVertical: "auto", marginLeft: 10 }}
          size={24}
          color="#22BABB"
        />
      )}
    />
  ),
}
