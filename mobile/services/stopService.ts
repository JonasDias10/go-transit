import { db } from "@/config/firebase";
import { Stop } from "@/types/stop";
import { arrayRemove, collection, doc, getDocs, runTransaction, setDoc } from "firebase/firestore";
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

    if (!stopSnap.exists()) {
      throw new Error("Stop does not exist");
    }

    const stop = stopSnap.data() as Stop;
    const routeIds = stop.routes;

    routeIds.forEach(({ id }) => {
      const routeDocRef = doc(db, ROUTES_COLLECTION_NAME, id);
      transaction.update(routeDocRef, {
        stops: arrayRemove({ id: stopId }),
      });
    });

    transaction.delete(stopDocRef);
  });
};

export const getAllStops = async (): Promise<Stop[]> => {
  const collectionRef = collection(db, STOPS_COLLECTION_NAME);
  const querySnapshot = await getDocs(collectionRef);

  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Stop) || [];
};
