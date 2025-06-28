import { addReview, getReviewByBusAndUser, updateReview } from "@/services/reviewService";
import { Review } from "@/types/review";
import { getAuth } from "firebase/auth";
import { useCallback, useEffect, useState } from "react";
import Toast from "react-native-toast-message";

export const useRating = (busId: string) => {
  const [rating, setRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState<Review | null>(null);

  useEffect(() => {
    const fetchRating = async () => {
      try {
        setLoading(true);
        const user = getAuth().currentUser;

        if (!user) return;

        const currentRating = await getReviewByBusAndUser(busId, user.uid);

        if (currentRating) {
          setReview(currentRating);
          setRating(currentRating.rating);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchRating();
  }, [busId]);

  const handleRating = useCallback(
    async (newRating: number) => {
      if (!loading) {
        try {
          const currentUser = getAuth().currentUser;
          if (!currentUser) return;

          setLoading(true);

          if (review) {
            await updateReview(review.id, { rating: newRating, comment: `${newRating} estrelas` });
          } else {
            await addReview(busId, {
              rating: newRating,
              comment: `${newRating} estrelas`,
              userId: currentUser.uid,
              username: currentUser.displayName || "",
            });
          }

          setRating(newRating);

          Toast.show({
            type: "success",
            text1: "Ônibus avaliado com sucesso!",
            position: "top",
          });
        } catch (error) {
          Toast.show({
            type: "error",
            text1: "Erro ao avaliar o Ônibus!",
            position: "top",
          });

          console.error(error);
        } finally {
          setLoading(false);
        }
      }
    },
    [review, loading, busId],
  );

  return { rating, loading, handleRating };
};
