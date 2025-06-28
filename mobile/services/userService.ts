import { db } from "@/config/firebase";
import { UserType } from "@/types/user";
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { USERS_COLLECTION_NAME } from "./collections";

export const addUserData = async (userId: string, user: Partial<UserType>): Promise<void> => {
  const collectionRef = collection(db, USERS_COLLECTION_NAME);
  const docRef = doc(collectionRef, userId);

  await setDoc(docRef, {
    ...user,
    id: userId,
    blocked: false,
    tourGuide: {
      userHomeTour: true,
      driverHomeTour: true,
      adminHomeTour: true,
    },
  });
};

export const getUserData = async (userId: string): Promise<UserType | null> => {
  const collectionRef = collection(db, USERS_COLLECTION_NAME);
  const docRef = doc(collectionRef, userId);
  const docSnap = await getDoc(docRef);

  return docSnap.exists() ? (docSnap.data() as UserType) : null;
};

export const getAllUsers = async (): Promise<UserType[]> => {
  const collectionRef = collection(db, USERS_COLLECTION_NAME);
  const querySnapshot = await getDocs(collectionRef);

  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as UserType) || [];
};

export const updateUser = async (userId: string, data: Partial<UserType>): Promise<void> => {
  const collectionRef = collection(db, USERS_COLLECTION_NAME);

  await setDoc(doc(collectionRef, userId), data, { merge: true });
};

export const blockUser = async (userId: string, blocked: boolean): Promise<void> => {
  const collectionRef = collection(db, USERS_COLLECTION_NAME);

  await setDoc(doc(collectionRef, userId), { blocked }, { merge: true });
};

export const completedTour = async (
  userId: string,
  partialTourGuide: Partial<UserType["tourGuide"]>,
): Promise<void> => {
  const collectionRef = collection(db, USERS_COLLECTION_NAME);

  await setDoc(
    doc(collectionRef, userId),
    {
      tourGuide: {
        ...partialTourGuide,
      },
    },
    { merge: true },
  );
};
