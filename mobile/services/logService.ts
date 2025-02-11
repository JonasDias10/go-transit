import { db } from "@/config/firebase";
import { collection, doc, setDoc } from "firebase/firestore";
import { LOGS_COLLECTION_NAME } from "./collections";

type LogType = {
  id: string;
  stackTrace: string;
  error: string;
};

export type AddLogType = Omit<LogType, "id">;

export const addLog = async (log: AddLogType): Promise<void> => {
  const collectionRef = collection(db, LOGS_COLLECTION_NAME);
  const docRef = doc(collectionRef);

  await setDoc(docRef, { ...log, id: docRef.id });
};
