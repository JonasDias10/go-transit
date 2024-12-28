import { db } from "@/config/firebase";
import { User } from "@/types/user";
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";

const COLLECTION_NAME = "users";

export const addUserData = async (userId: string, data: Partial<User>): Promise<void> => {
  try {
    const collectionRef = collection(db, COLLECTION_NAME);
    await setDoc(doc(collectionRef, userId), {
      name: data.name,
      email: data.email,
      isDriver: data.isDriver,
      driverLicense: data.driverLicense,
      role: data.role,
    });
  } catch (error) {
    console.error(`Erro ao salvar dados do usuário: ${error}`);
    throw error;
  }
};

export const getUserData = async (userId: string): Promise<User | null> => {
  try {
    const collectionRef = collection(db, COLLECTION_NAME);
    const docRef = doc(collectionRef, userId);
    const docSnap = await getDoc(docRef);

    return docSnap.exists() ? (docSnap.data() as User) : null;
  } catch (error) {
    console.error(`Erro ao recuperar dados do usuário: ${error}`);
    throw error;
  }
};

export const getAllUsers = async (): Promise<User[]> => {
  try {
    const collectionRef = collection(db, COLLECTION_NAME);
    const querySnapshot = await getDocs(collectionRef);

    return querySnapshot.docs.map((doc) => doc.data() as User);
  } catch (error) {
    console.error(`Erro ao recuperar todos os usuários: ${error}`);
    return [];
  }
};

export const updateUser = async (userId: string, data: Partial<User>): Promise<void> => {
  try {
    const collectionRef = collection(db, COLLECTION_NAME);
    await setDoc(doc(collectionRef, userId), data, { merge: true });
  } catch (error) {
    console.error(`Erro ao atualizar usuário: ${error}`);
    throw error;
  }
};
