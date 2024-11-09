import { Snackbar } from "react-native-paper";

export const NotificationSnackbar: React.FC<{
  message: string;
  onDismiss: () => void;
}> = ({ message, onDismiss }) => {
  return (
    <Snackbar
      visible={!!message}
      onDismiss={onDismiss}
      action={{
        label: "Fechar",
        onPress: onDismiss,
      }}
      wrapperStyle={{ top: 50 }}
    >
      {message}
    </Snackbar>
  );
};
