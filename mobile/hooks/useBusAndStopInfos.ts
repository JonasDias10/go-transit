import { Bus } from "@/types/bus";
import { Stop } from "@/types/stop";
import { useState } from "react";

type BusInfo = {
  open: boolean;
  bus: Bus | null;
};

type StopInfo = {
  open: boolean;
  stop: Stop | null;
};

export const useBusAndStopInfos = () => {
  const [stopInfo, setStopInfo] = useState<StopInfo>({
    open: false,
    stop: null,
  });

  const [busInfo, setBusInfo] = useState<BusInfo>({
    open: false,
    bus: null,
  });

  const openStopInfo = (stop: Stop) => {
    setStopInfo({ open: true, stop });
  };

  const closeStopInfo = () => {
    setStopInfo({ open: false, stop: null });
  };

  const openBusInfo = (bus: Bus) => {
    setBusInfo({ open: true, bus });
  };

  const closeBusInfo = () => {
    setBusInfo({ open: false, bus: null });
  };

  return {
    stopInfo,
    setStopInfo,
    busInfo,
    setBusInfo,
    openStopInfo,
    closeStopInfo,
    openBusInfo,
    closeBusInfo,
  };
};
