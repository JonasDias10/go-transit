import { db } from "@/config/firebase";
import { DriverData } from "@/types/driver";
import { collection, doc, getDoc, setDoc } from "firebase/firestore";

const COLLECTION_NAME = "users";

export const addDriverData = async (userId: string, data: DriverData): Promise<void> => {
  try {
    const collectionRef = collection(db, COLLECTION_NAME);
    await setDoc(doc(collectionRef, userId), {
      isDriver: data.isDriver,
      driverLicense: data.driverLicense,
    });
  } catch (error) {
    console.error(`Erro ao salvar dados do motorista: ${error}`);
    throw error;
  }
};

export const getDriverData = async (userId: string): Promise<DriverData | null> => {
  try {
    const collectionRef = collection(db, COLLECTION_NAME);
    const docRef = doc(collectionRef, userId);
    const docSnap = await getDoc(docRef);

    return docSnap.exists() ? (docSnap.data() as DriverData) : null;
  } catch (error) {
    console.error(`Erro ao recuperar dados do motorista: ${error}`);
    throw error;
  }
};
