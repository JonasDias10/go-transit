import { useTheme } from "@/hooks"
import { getAvgRatingByBus, getMyReviewByBus, saveReview } from "@/services/review-service"
import { Nullable, Optional } from "@/types/app"
import { Review } from "@/types/buses"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback } from "react"
import { View } from "react-native"
import { ActivityIndicator, Text } from "react-native-paper"
import StarRating from "react-native-star-rating-widget"

type Props = {
  busId?: Nullable<string>
  userId?: Nullable<string>
}

export function RatingBus({ busId, userId }: Props) {
  const { theme } = useTheme()
  const queryClient = useQueryClient()

  const { data: myReviewData, isLoading: loadingMyReview } = useQuery({
    queryKey: ["my-bus-review", busId, userId],
    queryFn: () => getMyReviewByBus(String(busId), String(userId)),
    enabled: !!busId && !!userId,
  })

  const { data: averageBusRating, isLoading: loadingAvg } = useQuery({
    queryKey: ["avg-bus-rating", busId],
    queryFn: () => getAvgRatingByBus(String(busId)),
    enabled: !!busId,
  })

  const ratingMutation = useMutation({
    mutationFn: saveReview,
    onMutate: async (newReview) => {
      if (!busId || !userId) return

      await queryClient.cancelQueries({ queryKey: ["my-bus-review", busId, userId] })

      queryClient.setQueryData<Optional<Review>>(["my-bus-review", busId, userId], (old) => {
        if (!old) return old
        return { ...old, rating: newReview.rating }
      })

      return { previousMyReview: myReviewData }
    },
    onError: (_err, _newReview, context) => {
      if (context?.previousMyReview) {
        queryClient.setQueryData(["my-bus-review", busId, userId], context.previousMyReview)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["avg-bus-rating", busId] })
      queryClient.invalidateQueries({ queryKey: ["my-bus-review", busId, userId] })
    },
  })

  const handleRating = useCallback(
    (newRating: number) => {
      if (!busId || !userId || loadingMyReview || ratingMutation.isPending) return

      ratingMutation.mutate({
        user_id: userId,
        bus_id: busId,
        rating: newRating,
      })
    },
    [busId, userId, loadingMyReview, ratingMutation],
  )

  return (
    <View
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 10,
        paddingVertical: 4,
        paddingHorizontal: 6,
      }}
    >
      <View style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <StarRating
          maxStars={5}
          starSize={30}
          enableHalfStar={false}
          rating={myReviewData?.rating || 0}
          onChange={handleRating}
        />

        {loadingAvg ? (
          <ActivityIndicator size="small" color={theme.colors.primary} style={{ marginTop: 5 }} />
        ) : (
          <Text variant="bodyLarge" style={{ marginTop: 5 }}>
            Classificação Geral - {(averageBusRating || 0).toFixed(1)}
          </Text>
        )}
      </View>
    </View>
  )
}
