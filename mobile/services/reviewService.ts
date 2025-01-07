import { db } from "@/config/firebase";
import {
  collection,
  doc,
  runTransaction,
  arrayRemove,
  arrayUnion,
  setDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { ROUTES_COLLECTION_NAME, REVIEWS_COLLECTION_NAME } from "./collections";
import { Review } from "@/types/review";

type AddReviewType = Omit<Review, "id" | "createdAt" | "routeId">;
type UpdateReviewType = Pick<AddReviewType, "rating" | "comment">;

export const addReview = async (routeId: string, review: AddReviewType): Promise<void> => {
  const reviewCollectionRef = collection(db, REVIEWS_COLLECTION_NAME);

  await runTransaction(db, async (transaction) => {
    const reviewDocRef = doc(reviewCollectionRef);

    const reviewId = reviewDocRef.id;

    transaction.set(reviewDocRef, {
      ...review,
      id: reviewId,
      createdAt: new Date().toISOString(),
      routeId,
    });

    const routeDocRef = doc(db, ROUTES_COLLECTION_NAME, routeId);

    transaction.update(routeDocRef, {
      reviews: arrayUnion({ id: reviewId }),
    });
  });
};

export const deleteReview = async (routeId: string, reviewId: string): Promise<void> => {
  const reviewDocRef = doc(db, REVIEWS_COLLECTION_NAME, reviewId);

  await runTransaction(db, async (transaction) => {
    const reviewSnap = await transaction.get(reviewDocRef);

    if (!reviewSnap.exists()) {
      throw new Error("Review not found");
    }

    const review = reviewSnap.data() as Review;

    if (review.routeId !== routeId) {
      throw new Error("Review does not belong to this route");
    }

    const routeDocRef = doc(db, ROUTES_COLLECTION_NAME, routeId);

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

export const getAllReviewsByRoute = async (routeId: string): Promise<Review[]> => {
  const collectionRef = collection(db, REVIEWS_COLLECTION_NAME);
  const q = query(collectionRef, where("routeId", "==", routeId));

  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Review) || [];
};
