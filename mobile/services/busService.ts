import { db } from "@/config/firebase";
import { Bus } from "@/types/bus";
import { LatLng } from "@/types/latLng";
import { Route } from "@/types/route";
import { collection, doc, getDoc, getDocs, increment, runTransaction, setDoc, updateDoc } from "firebase/firestore";
import { removeAllBookmarksForEntity } from "./bookmarkService";
import { BUSES_COLLECTION_NAME, REVIEWS_COLLECTION_NAME, ROUTES_COLLECTION_NAME } from "./collections";

type PartialBus = Partial<Bus>;

type AddBusType = Pick<Bus, "name" | "schedule" | "seats" | "licensePlate">;

type MoveBusType = {
  busId: string;
  currentPosition: LatLng;
  nextStopId: string | null;
  etaToNextStopInSeconds: number;
};

export const addBus = async (bus: AddBusType): Promise<void> => {
  const collectionRef = collection(db, BUSES_COLLECTION_NAME);
  const docRef = doc(collectionRef);

  await setDoc(docRef, {
    ...bus,
    id: docRef.id,
    onRoute: false,
    routes: [],
    reviews: [],
    currentPosition: { latitude: 0, longitude: 0 },
  } as PartialBus);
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

    await removeAllBookmarksForEntity({
      id: busId,
      type: "bus",
      transaction,
    });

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

export const moveBus = async ({
  busId,
  currentPosition,
  nextStopId,
  etaToNextStopInSeconds,
}: MoveBusType): Promise<void> => {
  const collectionRef = collection(db, BUSES_COLLECTION_NAME);

  await setDoc(
    doc(collectionRef, busId),
    {
      currentPosition,
      onRoute: true,
      takenSeats: 0,
      nextStopId,
      etaToNextStopInSeconds,
    } as PartialBus,
    { merge: true },
  );
};

export const stopBus = async (busId: string): Promise<void> => {
  const collectionRef = collection(db, BUSES_COLLECTION_NAME);

  await setDoc(
    doc(collectionRef, busId),
    {
      currentPosition: { latitude: 0, longitude: 0 },
      onRoute: false,
      takenSeats: 0,
      nextStopId: null,
      etaToNextStopInSeconds: 0,
    } as PartialBus,
    { merge: true },
  );
};

export const incrementTakenSeats = async (busId: string): Promise<void> => {
  const busRef = doc(db, BUSES_COLLECTION_NAME, busId);

  await updateDoc(busRef, {
    takenSeats: increment(1),
  });
};

export const decrementTakenSeats = async (busId: string): Promise<void> => {
  const busRef = doc(db, BUSES_COLLECTION_NAME, busId);
  const docSnap = await getDoc(busRef);

  if (docSnap.exists()) {
    const currentSeats = docSnap.data().takenSeats || 0;

    if (currentSeats > 0) {
      await updateDoc(busRef, {
        takenSeats: increment(-1),
      });
    }
  }
};
