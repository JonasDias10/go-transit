import { db } from "@/config/firebase";
import { Bus } from "@/types/bus";
import { arrayRemove, arrayUnion, collection, doc, getDocs, runTransaction, setDoc } from "firebase/firestore";
import { LatLng } from "react-native-maps";

const COLLECTION_NAME_BUSES = "buses";
const COLLECTION_NAME_STOPS = "stops";

type AddBusType = Omit<Bus, "id">;

export const addBus = async (bus: AddBusType): Promise<void> => {
  const collectionRef = collection(db, COLLECTION_NAME_BUSES);

  await runTransaction(db, async (transaction) => {
    const busDocRef = doc(collectionRef);
    const busId = busDocRef.id;

    transaction.set(busDocRef, {
      ...bus,
      id: busId,
    });

    const stopsIds = bus.stops.map(({ id }) => id);

    stopsIds.forEach((stopId) => {
      const stopRef = doc(db, COLLECTION_NAME_STOPS, stopId);

      transaction.update(stopRef, {
        buses: arrayUnion({ id: busId }),
      });
    });
  });
};

export const updateBus = async (busId: string, bus: Partial<AddBusType>): Promise<void> => {
  const collectionRef = collection(db, COLLECTION_NAME_BUSES);

  await runTransaction(db, async (transaction) => {
    const busDocRef = doc(collectionRef, busId);

    const currentBusSnapshot = await transaction.get(busDocRef);
    const currentBus = currentBusSnapshot.data() as Bus;

    const currentStopsIds = currentBus.stops.map(({ id }) => id);
    const newStopsIds = bus.stops ? bus.stops.map(({ id }) => id) : [];

    const stopsToRemove = currentStopsIds.filter((stopId) => !newStopsIds.includes(stopId));
    const stopsToAdd = newStopsIds.filter((stopId) => !currentStopsIds.includes(stopId));

    stopsToRemove.forEach((stopId) => {
      const stopRef = doc(db, COLLECTION_NAME_STOPS, stopId);
      transaction.update(stopRef, {
        buses: arrayRemove({ id: busId }),
      });
    });

    stopsToAdd.forEach((stopId) => {
      const stopRef = doc(db, COLLECTION_NAME_STOPS, stopId);
      transaction.update(stopRef, {
        buses: arrayUnion({ id: busId }),
      });
    });

    transaction.update(busDocRef, bus);
  });
};

export const deleteBus = async (busId: string): Promise<void> => {
  const collectionRef = collection(db, COLLECTION_NAME_BUSES);

  await runTransaction(db, async (transaction) => {
    const busDocRef = doc(collectionRef, busId);

    const currentBusSnapshot = await transaction.get(busDocRef);
    const currentBus = currentBusSnapshot.data() as Bus;

    currentBus.stops.forEach(({ id }) => {
      const stopRef = doc(db, COLLECTION_NAME_STOPS, id);
      transaction.update(stopRef, {
        buses: arrayRemove({ id: busId }),
      });
    });

    transaction.delete(busDocRef);
  });
};

export const getAllBuses = async (): Promise<Bus[]> => {
  const collectionRef = collection(db, COLLECTION_NAME_BUSES);
  const querySnapshot = await getDocs(collectionRef);

  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Bus) || [];
};

export const moveBus = async (busId: string, position: LatLng): Promise<void> => {
  const collectionRef = collection(db, COLLECTION_NAME_BUSES);

  await setDoc(doc(collectionRef, busId), { position }, { merge: true });
};
