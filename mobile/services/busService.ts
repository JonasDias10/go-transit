import { db } from "@/config/firebase";
import { Bus } from "@/types/bus";
import { arrayUnion, collection, deleteDoc, doc, getDocs, runTransaction, setDoc } from "firebase/firestore";

const COLLECTION_NAME_BUSES = "buses";
const COLLECTION_NAME_STOPS = "stops";

type AddBusType = Omit<Bus, "id">;

export const addBus = async (bus: AddBusType): Promise<void> => {
  const collectionRef = collection(db, COLLECTION_NAME_BUSES);

  await runTransaction(db, async (transaction) => {
    const busDocRef = doc(collectionRef);
    const busId = busDocRef.id;

    transaction.set(busDocRef, bus);

    const stopsIds = bus.stops.map(({ id }) => id);

    stopsIds.forEach((stopId) => {
      const stopRef = doc(db, COLLECTION_NAME_STOPS, stopId);

      transaction.update(stopRef, {
        buses: arrayUnion({ id: busId }),
      });
    });
  });
};

export const updateBus = async (busId: string, bus: Partial<Bus>): Promise<void> => {};

export const deleteBus = async (busId: string): Promise<void> => {
  const collectionRef = collection(db, COLLECTION_NAME_BUSES);
  const busDocRef = doc(collectionRef, busId);
  await deleteDoc(busDocRef);
};

export const getAllBuses = async (): Promise<Bus[]> => {
  const collectionRef = collection(db, COLLECTION_NAME_BUSES);
  const querySnapshot = await getDocs(collectionRef);

  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Bus) || [];
};
