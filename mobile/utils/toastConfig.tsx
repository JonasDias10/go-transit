import { Text } from "react-native-paper";
import { ErrorToast, ToastProps, SuccessToast, BaseToast } from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";

export const toastConfig = {
  success: (props: ToastProps) => (
    <SuccessToast
      {...props}
      style={{ borderLeftColor: "#02A676", borderLeftWidth: 10, width: "95%" }}
      text1Style={{ fontSize: 14 }}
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
      style={{ borderLeftColor: "#F44336", borderLeftWidth: 10, width: "95%" }}
      text1Style={{ fontSize: 14 }}
      renderLeadingIcon={() => (
        <Ionicons name="close-circle" style={{ marginVertical: "auto", marginLeft: 10 }} size={24} color="#F44336" />
      )}
    />
  ),
  info: (props: ToastProps) => (
    <BaseToast
      {...props}
      style={{ borderLeftColor: "#22BABB", borderLeftWidth: 10, width: "95%" }}
      text1Style={{ fontSize: 14 }}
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
};
