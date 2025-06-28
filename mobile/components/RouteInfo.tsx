import { useTheme } from "@/hooks/useTheme";
import { decrementTakenSeats, incrementTakenSeats } from "@/services/busService";
import { Bus } from "@/types/bus";
import { Route } from "@/types/route";
import { formatSeconds } from "@/utils/format-seconds";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { IconButton, Text } from "react-native-paper";
import { ToggleRouteButton } from "./ToggleRouteButton";

type Props = {
  isRouteStarted: boolean;
  handleFabAction: VoidFunction;
  isLoading?: boolean;
  durationInSeconds?: number;
  selectedData: {
    route: Route | null;
    bus: Bus | null;
  };
};

export function RouteInfo({ isRouteStarted, handleFabAction, selectedData, isLoading, durationInSeconds = 0 }: Props) {
  const { theme } = useTheme();

  const [takenSeats, setTakenSeats] = useState(0);

  const handleIncrementTakenSeats = useCallback(async () => {
    if (!selectedData.bus) return;

    try {
      await incrementTakenSeats(selectedData.bus.id);

      setTakenSeats((prev) => prev + 1);
    } catch (error) {
      console.error(error);
    }
  }, [selectedData.bus]);

  const handleDecrementTakenSeats = useCallback(async () => {
    if (!selectedData.bus || takenSeats === 0) return;

    try {
      await decrementTakenSeats(selectedData.bus.id);

      setTakenSeats((prev) => (prev > 0 ? prev - 1 : 0));
    } catch (error) {
      console.error(error);
    }
  }, [selectedData.bus, takenSeats]);

  return (
    <View style={styles.modalContainer}>
      <View
        style={{
          ...styles.container,
          backgroundColor: theme.colors.background,
          height: isRouteStarted ? styles.container.height : 80,
        }}
      >
        <ToggleRouteButton isRouteStarted={isRouteStarted} handleFabAction={handleFabAction} isLoading={isLoading} />

        {isRouteStarted && (
          <View style={styles.content}>
            <Text>Nome da Rota: {selectedData.route?.name}</Text>

            <Text>Chegada: {formatSeconds(durationInSeconds)}</Text>

            <Text>
              Ônibus: {selectedData.bus?.name} - {selectedData.bus?.licensePlate}
            </Text>

            <Text>
              Assentos: {takenSeats || 0} de {selectedData.bus?.seats}
            </Text>

            <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6 }}>
              <IconButton
                mode="contained"
                icon="minus"
                onPress={handleDecrementTakenSeats}
                style={{ borderRadius: 10 }}
              />

              <IconButton
                mode="contained"
                icon="plus"
                onPress={handleIncrementTakenSeats}
                style={{ borderRadius: 10 }}
              />
            </View>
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
    height: 210,
    flexDirection: "column",
    alignItems: "center",
    width: "100%",
  },
  content: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    width: "100%",
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 10,
    padding: 8,
    marginTop: 16,
  },
});
