import { db } from "@/config/firebase";
import { Review } from "@/types/review";
import { arrayUnion, collection, doc, getDocs, query, runTransaction, setDoc, where } from "firebase/firestore";
import { BUSES_COLLECTION_NAME, REVIEWS_COLLECTION_NAME } from "./collections";

type AddReviewType = Omit<Review, "id" | "createdAt" | "busId">;
type UpdateReviewType = Pick<AddReviewType, "rating" | "comment">;

export const addReview = async (busId: string, review: AddReviewType): Promise<void> => {
  const reviewCollectionRef = collection(db, REVIEWS_COLLECTION_NAME);

  await runTransaction(db, async (transaction) => {
    const reviewDocRef = doc(reviewCollectionRef);

    const reviewId = reviewDocRef.id;

    transaction.set(reviewDocRef, {
      ...review,
      id: reviewId,
      createdAt: new Date().toISOString(),
      busId,
    });

    const busDocRef = doc(db, BUSES_COLLECTION_NAME, busId);

    transaction.update(busDocRef, {
      reviews: arrayUnion({ id: reviewId }),
    });
  });
};

export const updateReview = async (reviewId: string, review: UpdateReviewType): Promise<void> => {
  const reviewDocRef = doc(db, REVIEWS_COLLECTION_NAME, reviewId);

  await setDoc(reviewDocRef, review, { merge: true });
};

export const getReviewByBusAndUser = async (busId: string, userId: string): Promise<Review | null> => {
  const collectionRef = collection(db, REVIEWS_COLLECTION_NAME);
  const q = query(collectionRef, where("busId", "==", busId), where("userId", "==", userId));

  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Review)[0] || null;
};

export const getAllReviewsByBus = async (busId: string): Promise<Review[]> => {
  const collectionRef = collection(db, REVIEWS_COLLECTION_NAME);
  const q = query(collectionRef, where("busId", "==", busId));

  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Review) || [];
};
