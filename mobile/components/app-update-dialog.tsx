import { useAppUpdateCheck } from "@/hooks/use-app-update-check"
import { Linking } from "react-native"
import { Dialog } from "./ui/dialog"

export function AppUpdateDialog() {
  const { isUpdateRequired, storeUrl, dismiss } = useAppUpdateCheck()

  return (
    <Dialog
      visible={isUpdateRequired}
      onDismiss={dismiss}
      title="Nova versão disponível"
      content="Uma nova versão do GoTransit está disponível, com correções importantes. Atualize para continuar recebendo notificações e melhorias."
      actions={[
        { label: "Depois", onPress: dismiss, mode: "outlined" },
        {
          label: "Atualizar agora",
          mode: "contained",
          onPress: () => {
            if (storeUrl) Linking.openURL(storeUrl)
            dismiss()
          },
        },
      ]}
    />
  )
}
