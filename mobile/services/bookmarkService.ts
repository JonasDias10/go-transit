import { db } from "@/config/firebase";
import { Bookmark, BusBookmark, CompleteBookmarks, StopBookmark } from "@/types/bookmark";
import { Bus } from "@/types/bus";
import { Stop } from "@/types/stop";
import { collection, doc, getDoc, getDocs, query, setDoc, Transaction, where } from "firebase/firestore";
import { BOOKMARKS_COLLECTION_NAME, BUSES_COLLECTION_NAME, STOPS_COLLECTION_NAME } from "./collections";

const getBookmarks = async (userId: string): Promise<Bookmark | null> => {
  const collectionRef = collection(db, BOOKMARKS_COLLECTION_NAME);
  const docRef = doc(collectionRef, userId);
  const docSnap = await getDoc(docRef);

  return docSnap.exists() ? (docSnap.data() as Bookmark) : null;
};

export const getCompleteBookmarks = async (userId: string): Promise<CompleteBookmarks> => {
  const bookmarks = await getBookmarks(userId);

  if (!bookmarks) return { buses: [], stops: [] };

  const busIds = bookmarks.busBookmarks || [];
  const stopIds = bookmarks.stopBookmarks || [];

  let buses: Bus[] = [];
  let stops: Stop[] = [];

  if (busIds.length > 0) {
    const busDocs = await getDocs(
      query(
        collection(db, BUSES_COLLECTION_NAME),
        where(
          "id",
          "in",
          busIds.map((b) => b.busId),
        ),
      ),
    );

    buses = busDocs.docs.map((doc) => doc.data() as Bus);
  }

  if (stopIds.length > 0) {
    const stopDocs = await getDocs(
      query(
        collection(db, STOPS_COLLECTION_NAME),
        where(
          "id",
          "in",
          stopIds.map((s) => s.stopId),
        ),
      ),
    );

    stops = stopDocs.docs.map((doc) => doc.data() as Stop);
  }

  return { buses, stops };
};

export const addStopBookmark = async (userId: string, stop: StopBookmark): Promise<void> => {
  const currData = await getBookmarks(userId);
  const docRef = doc(db, BOOKMARKS_COLLECTION_NAME, userId);

  const stopBookmarks: StopBookmark[] = currData?.stopBookmarks || [];

  const alreadyExists = stopBookmarks.some((bookmark) => bookmark.stopId === stop.stopId);

  if (!alreadyExists) {
    stopBookmarks.push(stop);
  }

  await setDoc(docRef, { stopBookmarks }, { merge: true });
};

export const addBusBookmark = async (userId: string, bus: BusBookmark): Promise<void> => {
  const currData = await getBookmarks(userId);
  const docRef = doc(db, BOOKMARKS_COLLECTION_NAME, userId);

  const busBookmarks: BusBookmark[] = currData?.busBookmarks || [];

  const alreadyExists = busBookmarks.some((bookmark) => bookmark.busId === bus.busId);

  if (!alreadyExists) {
    busBookmarks.push(bus);
  }

  await setDoc(docRef, { busBookmarks }, { merge: true });
};

export const removeStopBookmark = async (userId: string, stopId: string): Promise<void> => {
  const currData = await getBookmarks(userId);
  const docRef = doc(db, BOOKMARKS_COLLECTION_NAME, userId);

  const stopBookmarks = currData?.stopBookmarks || [];
  const newStopBookmarks = stopBookmarks.filter((bookmark) => bookmark.stopId !== stopId);

  await setDoc(docRef, { stopBookmarks: newStopBookmarks }, { merge: true });
};

export const removeBusBookmark = async (userId: string, busId: string): Promise<void> => {
  const currData = await getBookmarks(userId);
  const docRef = doc(db, BOOKMARKS_COLLECTION_NAME, userId);

  const busBookmarks = currData?.busBookmarks || [];
  const newBusBookmarks = busBookmarks.filter((bookmark) => bookmark.busId !== busId);

  await setDoc(docRef, { busBookmarks: newBusBookmarks }, { merge: true });
};

type BookmarkType = "bus" | "stop";

type RemoveAllType = {
  type: BookmarkType;
  id: string;
  transaction: Transaction;
};

export const removeAllBookmarksForEntity = async ({ id, transaction, type }: RemoveAllType): Promise<void> => {
  const collectionRef = collection(db, BOOKMARKS_COLLECTION_NAME);
  const querySnapshot = await getDocs(collectionRef);

  const field = type === "bus" ? "busBookmarks" : "stopBookmarks";
  const idField = type === "bus" ? "busId" : "stopId";

  querySnapshot.forEach((doc) => {
    const data = doc.data() as Bookmark;
    const bookmarks = data[field] || [];
    const newBookmarks = bookmarks.filter((b: any) => b[idField] !== id);

    if (newBookmarks.length !== bookmarks.length) {
      transaction.set(doc.ref, { [field]: newBookmarks }, { merge: true });
    }
  });
};
