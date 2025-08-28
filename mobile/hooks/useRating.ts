import { addReview, getReviewByBusAndUser, updateReview } from "@/services/reviewService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAuth } from "firebase/auth";
import { useCallback } from "react";
import Toast from "react-native-toast-message";

export const useRating = (busId: string) => {
  const queryClient = useQueryClient();

  const { data: reviewData, isLoading: loadingReview } = useQuery({
    queryKey: ["rating", busId],
    queryFn: () => {
      const { currentUser } = getAuth();

      if (!currentUser) return null;

      return getReviewByBusAndUser(busId, currentUser.uid);
    },
    enabled: !!busId,
  });

  const updateMutation = useMutation({
    mutationFn: ({ reviewId, rating }: { reviewId: string; rating: number }) =>
      updateReview(reviewId, { rating, comment: `${rating} estrelas` }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rating", busId] });

      Toast.show({
        type: "success",
        text1: "Ônibus avaliado com sucesso!",
        position: "top",
      });
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Erro ao avaliar o Ônibus!",
        position: "top",
      });
    },
  });

  const addMutation = useMutation({
    mutationFn: ({ rating }: { rating: number }) => {
      const { currentUser } = getAuth();

      if (!currentUser) throw new Error("Usuário não autenticado");

      return addReview(busId, {
        rating,
        comment: `${rating} estrelas`,
        userId: currentUser.uid,
        username: currentUser.displayName || "",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rating", busId] });

      Toast.show({
        type: "success",
        text1: "Ônibus avaliado com sucesso!",
        position: "top",
      });
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Erro ao avaliar o Ônibus!",
        position: "top",
      });
    },
  });

  const handleRating = useCallback(
    async (newRating: number) => {
      if (loadingReview || addMutation.isPending || updateMutation.isPending) return;

      if (reviewData?.id) {
        updateMutation.mutate({ reviewId: reviewData.id, rating: newRating });
        return;
      }

      addMutation.mutate({ rating: newRating });
    },
    [addMutation, loadingReview, reviewData?.id, updateMutation],
  );

  return { rating: reviewData?.rating || 0, loading: loadingReview, handleRating };
};
