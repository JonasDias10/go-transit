type BusStop = {
  id: string;
};

export type Stop = {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  buses: BusStop[];
};
