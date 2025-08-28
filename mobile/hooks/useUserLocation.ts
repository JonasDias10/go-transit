import { TEN_SECONDS_MS } from "@/utils/times";
import * as Location from "expo-location";
import { useEffect, useMemo, useRef, useState } from "react";
import Toast from "react-native-toast-message";

type UserLocationOptions = {
  timeInterval?: number;
  distanceIntervalInMeters?: number;
  accuracy?: Location.Accuracy;
  enableHighAccuracy?: boolean;
};

const defaultLocation: Location.LocationObject = {
  mocked: false,
  coords: {
    latitude: 0,
    longitude: 0,
    altitude: 0,
    accuracy: 0,
    altitudeAccuracy: 0,
    heading: 0,
    speed: 0,
  },
  timestamp: 0,
};

export const useUserLocation = (options: UserLocationOptions) => {
  const {
    accuracy = Location.Accuracy.Balanced,
    distanceIntervalInMeters = 10,
    enableHighAccuracy = false,
    timeInterval = TEN_SECONDS_MS,
  } = options;

  const isMounted = useRef(false);

  const [location, setLocation] = useState<Location.LocationObject>(defaultLocation);

  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);

  const handleError = (error: unknown) => {
    if (!isMounted.current) return;

    const errorMessage = error instanceof Error ? error.message : "Erro desconhecido ao obter a localização.";

    Toast.show({
      type: "error",
      text1: errorMessage,
      position: "top",
    });
  };

  const cleanupSubscription = () => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }

    isMounted.current = false;
  };

  useEffect(() => {
    const requestLocationPermission = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (!isMounted.current) return;

        if (status !== "granted") {
          return Toast.show({
            type: "error",
            text1: "Permissão para acessar a localização foi negada.",
            position: "top",
          });
        }

        initializeLocationTracking();
      } catch (error) {
        handleError(error);
      }
    };

    const initializeLocationTracking = async () => {
      const lastKnownLocation = await Location.getLastKnownPositionAsync({
        requiredAccuracy: enableHighAccuracy ? accuracy : undefined,
      });

      if (isMounted.current && lastKnownLocation) {
        setLocation(lastKnownLocation);
      }

      subscriptionRef.current = await Location.watchPositionAsync(
        {
          accuracy,
          distanceInterval: distanceIntervalInMeters,
          timeInterval,
          mayShowUserSettingsDialog: true,
        },
        (newLocation) => {
          if (isMounted.current) setLocation(newLocation);
        },
      );
    };

    requestLocationPermission();

    isMounted.current = true;

    return () => cleanupSubscription();
  }, [accuracy, distanceIntervalInMeters, enableHighAccuracy, timeInterval]);

  return useMemo(() => ({ location: location || defaultLocation }), [location]);
};
