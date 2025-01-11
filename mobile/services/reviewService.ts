import { db } from "@/config/firebase";
import { Review } from "@/types/review";
import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDocs,
  query,
  runTransaction,
  setDoc,
  where,
} from "firebase/firestore";
import { REVIEWS_COLLECTION_NAME, ROUTES_COLLECTION_NAME } from "./collections";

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

    const routeDocRef = doc(db, ROUTES_COLLECTION_NAME, busId);

    transaction.update(routeDocRef, {
      reviews: arrayUnion({ id: reviewId }),
    });
  });
};

export const deleteReview = async (busId: string, reviewId: string): Promise<void> => {
  const reviewDocRef = doc(db, REVIEWS_COLLECTION_NAME, reviewId);

  await runTransaction(db, async (transaction) => {
    const reviewSnap = await transaction.get(reviewDocRef);

    if (!reviewSnap.exists()) {
      throw new Error("Review not found");
    }

    const review = reviewSnap.data() as Review;

    if (review.busId !== busId) {
      throw new Error("Review does not belong to this route");
    }

    const routeDocRef = doc(db, ROUTES_COLLECTION_NAME, busId);

    transaction.update(routeDocRef, {
      reviews: arrayRemove({ id: reviewId }),
    });

    transaction.delete(reviewDocRef);
  });
};

export const updateReview = async (reviewId: string, review: UpdateReviewType): Promise<void> => {
  const reviewDocRef = doc(db, REVIEWS_COLLECTION_NAME, reviewId);

  await setDoc(reviewDocRef, review, { merge: true });
};

export const getAllReviewsByBus = async (busId: string): Promise<Review[]> => {
  const collectionRef = collection(db, REVIEWS_COLLECTION_NAME);
  const q = query(collectionRef, where("busId", "==", busId));

  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Review) || [];
};
