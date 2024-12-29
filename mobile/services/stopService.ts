import { db } from "@/config/firebase";
import { Stop } from "@/types/stop";
import { collection, deleteDoc, doc, getDoc, setDoc } from "firebase/firestore";

const COLLECTION_NAME = "stops";

type AddStopType = Omit<Stop, "id">;

export const addStop = async (stop: AddStopType): Promise<void> => {
  try {
    const collectionRef = collection(db, COLLECTION_NAME);
    await setDoc(doc(collectionRef), stop);
  } catch (error) {
    console.error("Error adding stop:", error);
  }
};

export const updateStop = async (stopId: string, stop: Partial<Stop>): Promise<void> => {
  try {
    const collectionRef = collection(db, COLLECTION_NAME);
    await setDoc(doc(collectionRef, stopId), stop, { merge: true });
  } catch (error) {
    console.error("Error updating stop:", error);
  }
};

export const deleteStop = async (stopId: string): Promise<void> => {
  try {
    const collectionRef = collection(db, COLLECTION_NAME);
    const stopDocRef = doc(collectionRef, stopId);
    await deleteDoc(stopDocRef);
  } catch (error) {
    console.error("Error deleting stop:", error);
  }
};
