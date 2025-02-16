import { useTheme } from "@/hooks/useTheme";
import { Bus } from "@/types/bus";
import { Route } from "@/types/route";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { ToggleRouteButton } from "./ToggleRouteButton";

type Props = {
  isRouteStarted: boolean;
  handleFabAction: () => void;
  isLoading?: boolean;
  selectedData: {
    route: Route | null;
    bus: Bus | null;
  };
};

export function RouteInfo({ isRouteStarted, handleFabAction, selectedData, isLoading }: Props) {
  const { theme } = useTheme();

  return (
    <View style={styles.modalContainer}>
      <View style={{ ...styles.container, backgroundColor: theme.colors.background }}>
        <ToggleRouteButton isRouteStarted={isRouteStarted} handleFabAction={handleFabAction} isLoading={isLoading} />

        {isRouteStarted && (
          <View style={styles.content}>
            <Text>Rota em Andamento</Text>
            <Text>Rota: {selectedData.route?.name}</Text>

            <Text>
              Ônibus: {selectedData.bus?.name} - {selectedData.bus?.licensePlate}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    position: "absolute",
    bottom: 0,
    margin: 0,
    width: "100%",
  },
  container: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    height: 180,
    flexDirection: "column",
    alignItems: "center",
    width: "100%",
  },
  content: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 10,
    padding: 8,
    marginTop: 16,
  },
});
