import { db } from "@/config/firebase";
import { Bus } from "@/types/bus";
import { Route } from "@/types/route";
import { collection, doc, getDocs, runTransaction, setDoc } from "firebase/firestore";
import { LatLng } from "react-native-maps";
import { BUSES_COLLECTION_NAME, REVIEWS_COLLECTION_NAME, ROUTES_COLLECTION_NAME } from "./collections";

type AddBusType = Pick<Bus, "name" | "schedule" | "seats" | "licensePlate">;

export const addBus = async (bus: AddBusType): Promise<void> => {
  const collectionRef = collection(db, BUSES_COLLECTION_NAME);
  const docRef = doc(collectionRef);

  await setDoc(docRef, {
    ...bus,
    id: docRef.id,
    onRoute: false,
    routes: [],
    reviews: [],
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

    if (!busSnap.exists()) throw new Error("Bus does not exist");

    const bus = busSnap.data() as Bus;
    const routes = bus.routes;
    const reviews = bus.reviews;

    reviews.forEach(({ id }) => {
      const reviewDocRef = doc(db, REVIEWS_COLLECTION_NAME, id);
      transaction.delete(reviewDocRef);
    });

    for (const { id } of routes) {
      const routeDocRef = doc(db, ROUTES_COLLECTION_NAME, id);
      const routeSnap = await transaction.get(routeDocRef);

      if (routeSnap.exists()) {
        const route = routeSnap.data() as Route;

        const updatedBuses = route.buses.filter((s) => s.id !== busId);

        transaction.update(routeDocRef, {
          buses: updatedBuses,
        });
      }
    }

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

export const stopBus = async (busId: string): Promise<void> => {
  const collectionRef = collection(db, BUSES_COLLECTION_NAME);
  await setDoc(doc(collectionRef, busId), { position: { latitude: 0, longitude: 0 }, onRoute: false }, { merge: true });
};
