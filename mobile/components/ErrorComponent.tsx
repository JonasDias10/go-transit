import { addLog } from "@/services/logService";
import { useCallback, useState } from "react";
import { View } from "react-native";
import ErrorBoundary from "react-native-error-boundary";
import { Button, Text } from "react-native-paper";

type Props = {
  children: JSX.Element;
};

export function ErrorBoundaryComponent({ children }: Props) {
  const [error, setError] = useState({
    stackTrace: "",
    error: new Error(""),
  });

  const sendLogs = useCallback(async () => {
    console.log(error);
    try {
      await addLog({
        stackTrace: error.stackTrace,
        error: error.error.message,
      });
    } catch (error) {
      console.error(error);
    } finally {
      setError({
        stackTrace: "",
        error: new Error(""),
      });
    }
  }, [error]);

  const Fallback = () => (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 20,
      }}
    >
      <View style={{ alignItems: "center" }}>
        <Text variant="titleLarge">Algo não ocorreu corretamente!</Text>
        <Text variant="bodyLarge">Por favor, tente novamente mais tarde.</Text>
      </View>

      <Button mode="contained" style={{ borderRadius: 10 }} onPress={sendLogs}>
        Enviar Logs
      </Button>
    </View>
  );

  const errorHandler = useCallback((error: Error, stackTrace: string) => {
    setError({ error, stackTrace });
  }, []);

  return (
    <ErrorBoundary FallbackComponent={Fallback} onError={errorHandler}>
      {children}
    </ErrorBoundary>
  );
}
