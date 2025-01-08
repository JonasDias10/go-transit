import { db } from "@/config/firebase";
import { Bus } from "@/types/bus";
import { collection, doc, getDocs, setDoc, runTransaction, arrayRemove } from "firebase/firestore";
import { LatLng } from "react-native-maps";
import { BUSES_COLLECTION_NAME, ROUTES_COLLECTION_NAME } from "./collections";

type AddBusType = Pick<Bus, "name" | "schedule" | "seats">;

export const addBus = async (bus: AddBusType): Promise<void> => {
  const collectionRef = collection(db, BUSES_COLLECTION_NAME);
  const docRef = doc(collectionRef);

  await setDoc(docRef, {
    ...bus,
    id: docRef.id,
    onRoute: false,
    routes: [],
    position: { latitude: 0, longitude: 0 },
  });
};

export const updateBus = async (busId: string, bus: Partial<AddBusType>): Promise<void> => {
  const collectionRef = collection(db, BUSES_COLLECTION_NAME);
  await setDoc(doc(collectionRef, busId), bus, { merge: true });
};

export const deleteBus = async (busId: string): Promise<void> => {
  const busDocRef = doc(db, BUSES_COLLECTION_NAME, busId);

  await runTransaction(db, async (transaction) => {
    const busSnap = await transaction.get(busDocRef);

    if (!busSnap.exists()) {
      throw new Error("Bus does not exist");
    }

    const bus = busSnap.data() as Bus;
    const routeIds = bus.routes;

    routeIds.forEach(({ id }) => {
      const routeDocRef = doc(db, ROUTES_COLLECTION_NAME, id);

      transaction.update(routeDocRef, {
        buses: arrayRemove({ id: busId }),
      });
    });

    transaction.delete(busDocRef);
  });
};

export const getAllBuses = async (): Promise<Bus[]> => {
  const collectionRef = collection(db, BUSES_COLLECTION_NAME);
  const querySnapshot = await getDocs(collectionRef);

  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Bus) || [];
};

export const moveBus = async (busId: string, position: LatLng): Promise<void> => {
  const collectionRef = collection(db, BUSES_COLLECTION_NAME);

  await setDoc(doc(collectionRef, busId), { position, onRoute: true }, { merge: true });
};
