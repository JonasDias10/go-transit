import { db } from "@/config/firebase";
import { Bookmark, BusBookmark, StopBookmark } from "@/types/bookmark";
import { collection, doc, getDoc, setDoc } from "firebase/firestore";

const COLLECTION_NAME = "bookmarks";

const getBookmarks = async (userId: string): Promise<Bookmark | null> => {
  try {
    const collectionRef = collection(db, COLLECTION_NAME);
    const docRef = doc(collectionRef, userId);
    const docSnap = await getDoc(docRef);

    return docSnap.exists() ? (docSnap.data() as Bookmark) : null;
  } catch (error) {
    console.error(`Erro ao recuperar bookmarks: ${error}`);
    throw error;
  }
};

export const addStopBookmark = async (userId: string, data: StopBookmark): Promise<void> => {
  try {
    const currData = await getBookmarks(userId);
    const docRef = doc(db, COLLECTION_NAME, userId);

    const stopBookmarks: StopBookmark[] = currData?.stopBookmarks || [];

    const alreadyExists = stopBookmarks.some((bookmark) => bookmark.stopId === data.stopId);

    if (!alreadyExists) {
      stopBookmarks.push(data);
    }

    await setDoc(docRef, { stopBookmarks }, { merge: true });
  } catch (error) {
    console.error(`Erro ao adicionar bookmark: ${error}`);
    throw error;
  }
};

export const addBusBookmark = async (userId: string, data: BusBookmark): Promise<void> => {
  try {
    const currData = await getBookmarks(userId);
    const docRef = doc(db, COLLECTION_NAME, userId);

    const busBookmarks: BusBookmark[] = currData?.busBookmarks || [];

    const alreadyExists = busBookmarks.some((bookmark) => bookmark.busId === data.busId);

    if (!alreadyExists) {
      busBookmarks.push(data);
    }

    await setDoc(docRef, { busBookmarks }, { merge: true });
  } catch (error) {
    console.error(`Erro ao adicionar bookmark: ${error}`);
    throw error;
  }
};

export const removeStopBookmark = async (userId: string, stopId: string): Promise<void> => {
  try {
    const currData = await getBookmarks(userId);
    const docRef = doc(db, COLLECTION_NAME, userId);

    const stopBookmarks = currData?.stopBookmarks || [];
    const newStopBookmarks = stopBookmarks.filter((bookmark) => bookmark.stopId !== stopId);

    await setDoc(docRef, { stopBookmarks: newStopBookmarks }, { merge: true });
  } catch (error) {
    console.error(`Erro ao remover bookmark: ${error}`);
    throw error;
  }
};

export const removeBusBookmark = async (userId: string, busId: string): Promise<void> => {
  try {
    const currData = await getBookmarks(userId);
    const docRef = doc(db, COLLECTION_NAME, userId);

    const busBookmarks = currData?.busBookmarks || [];
    const newBusBookmarks = busBookmarks.filter((bookmark) => bookmark.busId !== busId);

    await setDoc(docRef, { busBookmarks: newBusBookmarks }, { merge: true });
  } catch (error) {
    console.error(`Erro ao remover bookmark: ${error}`);
    throw error;
  }
};
