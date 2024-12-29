import { db } from "@/config/firebase";
import { Bus } from "@/types/bus";
import { collection, deleteDoc, doc, setDoc } from "firebase/firestore";

const COLLECTION_NAME = "buses";

type AddBusType = Omit<Bus, "id">;

export const addBus = async (bus: AddBusType): Promise<void> => {
  try {
    const collectionRef = collection(db, COLLECTION_NAME);
    await setDoc(doc(collectionRef), bus);
  } catch (error) {
    console.error("Error adding bus:", error);
  }
};

export const updateBus = async (busId: string, bus: Partial<Bus>): Promise<void> => {
  try {
    const collectionRef = collection(db, COLLECTION_NAME);
    await setDoc(doc(collectionRef, busId), bus, { merge: true });
  } catch (error) {
    console.error("Error updating bus:", error);
  }
};

export const deleteBus = async (busId: string): Promise<void> => {
  try {
    const collectionRef = collection(db, COLLECTION_NAME);
    const busDocRef = doc(collectionRef, busId);
    await deleteDoc(busDocRef);
  } catch (error) {
    console.error("Error deleting bus:", error);
  }
};
