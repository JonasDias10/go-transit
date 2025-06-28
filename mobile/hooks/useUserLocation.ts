import { TEN_SECONDS_MS } from "@/utils/times";
import * as Location from "expo-location";
import { useEffect, useMemo, useRef, useState } from "react";

type UserLocationOptions = {
  timeInterval?: number;
  distanceIntervalInMeters?: number;
  accuracy?: Location.Accuracy;
  enableHighAccuracy?: boolean;
};

export const useUserLocation = (options: UserLocationOptions) => {
  const {
    accuracy = Location.Accuracy.High,
    distanceIntervalInMeters = 10,
    enableHighAccuracy = false,
    timeInterval = TEN_SECONDS_MS,
  } = options;

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);

  useEffect(() => {
    let isMounted = true;

    const requestLocationPermission = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (!isMounted) return;

        if (status !== "granted") {
          return setErrorMsg("Permissão para acessar a localização foi negada.");
        }

        await initializeLocationTracking();
      } catch (error) {
        handleError(error);
      }
    };

    const initializeLocationTracking = async () => {
      const lastKnownLocation = await Location.getLastKnownPositionAsync({
        requiredAccuracy: enableHighAccuracy ? accuracy : undefined,
      });

      if (isMounted && lastKnownLocation) {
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
          if (isMounted) {
            setLocation(newLocation);
          }
        },
      );
    };

    const handleError = (error: unknown) => {
      if (!isMounted) return;
      const errorMessage = error instanceof Error ? error.message : "Erro desconhecido ao obter a localização.";
      setErrorMsg(errorMessage);
    };

    requestLocationPermission();

    return () => {
      isMounted = false;
      cleanupSubscription();
    };
  }, [accuracy, distanceIntervalInMeters, enableHighAccuracy, timeInterval]);

  const cleanupSubscription = () => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }
  };

  return useMemo(() => ({ location, errorMsg }), [location, errorMsg]);
};
