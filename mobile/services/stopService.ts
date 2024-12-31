import { db } from "@/config/firebase";
import { Stop } from "@/types/stop";
import { collection, deleteDoc, doc, getDocs, setDoc } from "firebase/firestore";

const COLLECTION_NAME = "stops";

type AddStopType = Omit<Stop, "id">;

export const addStop = async (stop: AddStopType): Promise<void> => {
  const collectionRef = collection(db, COLLECTION_NAME);
  const docRef = doc(collectionRef);
  await setDoc(docRef, {
    ...stop,
    id: docRef.id,
  });
};

export const updateStop = async (stopId: string, stop: Partial<AddStopType>): Promise<void> => {
  const collectionRef = collection(db, COLLECTION_NAME);
  await setDoc(doc(collectionRef, stopId), stop, { merge: true });
};

export const deleteStop = async (stopId: string): Promise<void> => {
  const collectionRef = collection(db, COLLECTION_NAME);
  const stopDocRef = doc(collectionRef, stopId);
  await deleteDoc(stopDocRef);
};

export const getAllStops = async (): Promise<Stop[]> => {
  const collectionRef = collection(db, COLLECTION_NAME);
  const querySnapshot = await getDocs(collectionRef);

  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Stop) || [];
};
