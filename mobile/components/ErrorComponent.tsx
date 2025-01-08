import { BackHandler, View } from "react-native";
import ErrorBoundary from "react-native-error-boundary";
import { Button, Text } from "react-native-paper";

type Props = {
  children: JSX.Element;
};

export function ErrorBoundaryComponent({ children }: Props) {
  const closeApp = () => BackHandler.exitApp();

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

      <Button mode="contained" style={{ borderRadius: 10 }} onPress={closeApp}>
        Fechar App e Enviar Logs
      </Button>
    </View>
  );

  const errorHandler = (error: Error, stackTrace: string) => {
    console.error(error, stackTrace);
  };

  return (
    <ErrorBoundary FallbackComponent={Fallback} onError={errorHandler}>
      {children}
    </ErrorBoundary>
  );
}
