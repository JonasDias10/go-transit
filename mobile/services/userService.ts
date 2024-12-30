import { db } from "@/config/firebase";
import { User } from "@/types/user";
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";

const COLLECTION_NAME = "users";

export const addUserData = async (userId: string, data: Partial<User>): Promise<void> => {
  const collectionRef = collection(db, COLLECTION_NAME);
  await setDoc(doc(collectionRef, userId), {
    name: data.name,
    email: data.email,
    isDriver: data.isDriver,
    driverLicense: data.driverLicense,
    role: data.role,
  });
};

export const getUserData = async (userId: string): Promise<User | null> => {
  const collectionRef = collection(db, COLLECTION_NAME);
  const docRef = doc(collectionRef, userId);
  const docSnap = await getDoc(docRef);

  return docSnap.exists() ? (docSnap.data() as User) : null;
};

export const getAllUsers = async (): Promise<User[]> => {
  const collectionRef = collection(db, COLLECTION_NAME);
  const querySnapshot = await getDocs(collectionRef);

  return querySnapshot.docs.map((doc) => doc.data() as User) || [];
};

export const updateUser = async (userId: string, data: Partial<User>): Promise<void> => {
  const collectionRef = collection(db, COLLECTION_NAME);
  await setDoc(doc(collectionRef, userId), data, { merge: true });
};
