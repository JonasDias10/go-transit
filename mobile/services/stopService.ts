import { db } from "@/config/firebase";
import { Route } from "@/types/route";
import { Stop } from "@/types/stop";
import { collection, doc, getDocs, runTransaction, setDoc } from "firebase/firestore";
import { removeAllBookmarksForEntity } from "./bookmarkService";
import { ROUTES_COLLECTION_NAME, STOPS_COLLECTION_NAME } from "./collections";

type AddStopType = Pick<Stop, "name" | "latitude" | "longitude">;

export const addStop = async (stop: AddStopType): Promise<void> => {
  const collectionRef = collection(db, STOPS_COLLECTION_NAME);
  const docRef = doc(collectionRef);

  await setDoc(docRef, { ...stop, id: docRef.id, routes: [] });
};

export const updateStop = async (stopId: string, stop: Partial<AddStopType>): Promise<void> => {
  const collectionRef = collection(db, STOPS_COLLECTION_NAME);

  await setDoc(doc(collectionRef, stopId), stop, { merge: true });
};

export const deleteStop = async (stopId: string): Promise<void> => {
  const stopDocRef = doc(db, STOPS_COLLECTION_NAME, stopId);

  await runTransaction(db, async (transaction) => {
    const stopSnap = await transaction.get(stopDocRef);

    if (!stopSnap.exists()) throw new Error("Stop does not exist");

    const stop = stopSnap.data() as Stop;
    const routes = stop.routes;

    await removeAllBookmarksForEntity({
      id: stopId,
      type: "stop",
      transaction,
    });

    for (const { id } of routes) {
      const routeDocRef = doc(db, ROUTES_COLLECTION_NAME, id);
      const routeSnap = await transaction.get(routeDocRef);

      if (routeSnap.exists()) {
        const route = routeSnap.data() as Route;

        const updatedStops = route.stops
          .filter((s) => s.id !== stopId)
          .map((s) => ({ ...s, orderInRoute: Math.max(s.orderInRoute - 1, 0) }));

        transaction.update(routeDocRef, {
          stops: updatedStops,
        });
      }
    }

    transaction.delete(stopDocRef);
  });
};

export const getAllStops = async (): Promise<Stop[]> => {
  const collectionRef = collection(db, STOPS_COLLECTION_NAME);
  const querySnapshot = await getDocs(collectionRef);

  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Stop) || [];
};
