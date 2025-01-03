import { moveBus } from "@/services/busService";
import { LatLng } from "react-native-maps";

const positions: LatLng[] = [
  {
    latitude: -11.303176,
    longitude: -41.853984,
    // title: "Praça do Feijão",
  },
  {
    latitude: -11.302389,
    longitude: -41.847896,
    // title: "Rodoviária",
  },
  {
    latitude: -11.306002,
    longitude: -41.850294,
    // title: "Posto de Gasolina",
  },
  {
    latitude: -11.311284,
    longitude: -41.855997,
    // title: "Ponto da Skin",
  },
  {
    latitude: -11.327708,
    longitude: -41.863701,
    // title: "IFBA",
  },
];

export const fakeBusStartRoute = async (busId: string, active = false): Promise<void> => {
  if (active) {
    const promises = positions.map((position, index) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          moveBus(busId, position);
          resolve(true);
        }, 5000 * index);
      });
    });
    await Promise.all(promises);
  }
};
