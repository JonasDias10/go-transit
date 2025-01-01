import { db } from "@/config/firebase";
import { UserType } from "@/types/user";
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";

const COLLECTION_NAME = "users";

export const addUserData = async (userId: string, data: Partial<UserType>): Promise<void> => {
  const collectionRef = collection(db, COLLECTION_NAME);
  const docRef = doc(collectionRef, userId);

  await setDoc(docRef, {
    id: userId,
    name: data.name,
    email: data.email,
    isDriver: data.isDriver,
    driverLicense: data.driverLicense,
    role: data.role,
    blocked: false,
  });
};

export const getUserData = async (userId: string): Promise<UserType | null> => {
  const collectionRef = collection(db, COLLECTION_NAME);
  const docRef = doc(collectionRef, userId);
  const docSnap = await getDoc(docRef);

  return docSnap.exists() ? (docSnap.data() as UserType) : null;
};

export const getAllUsers = async (): Promise<UserType[]> => {
  const collectionRef = collection(db, COLLECTION_NAME);
  const querySnapshot = await getDocs(collectionRef);

  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as UserType) || [];
};

export const updateUser = async (userId: string, data: Partial<UserType>): Promise<void> => {
  const collectionRef = collection(db, COLLECTION_NAME);
  await setDoc(doc(collectionRef, userId), data, { merge: true });
};

export const blockUser = async (userId: string): Promise<void> => {
  const collectionRef = collection(db, COLLECTION_NAME);
  await setDoc(doc(collectionRef, userId), { blocked: true }, { merge: true });
};
