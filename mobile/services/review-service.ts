import { supabase } from "@/lib/supabase"
import { Nullable } from "@/types/app"
import { Review, ReviewInput } from "@/types/buses"

export const saveReview = async (input: ReviewInput): Promise<void> => {
  try {
    const { error: reviewError } = await supabase.from("bus_reviews").upsert(
      {
        user_id: input.user_id,
        bus_id: input.bus_id,
        rating: input.rating,
        comment: input.comment,
      },
      { onConflict: "user_id,bus_id" },
    )

    if (reviewError) throw reviewError || new Error("Failed to add review")
  } catch (error) {
    console.error("Error saving review:", error)

    throw error
  }
}

export const getMyReviewByBus = async (busId: string, userId: string): Promise<Nullable<Review>> => {
  try {
    const { data: reviewData, error: reviewError } = await supabase
      .from("bus_reviews")
      .select()
      .eq("bus_id", busId)
      .eq("user_id", userId)
      .maybeSingle()

    if (reviewError) throw reviewError

    return reviewData
  } catch (error) {
    console.error("Error fetching review:", error)
    return null
  }
}

export const getAvgRatingByBus = async (busId: string): Promise<number> => {
  try {
    const { data: busRatingData, error: busRatingError } = await supabase.rpc("get_avg_bus_rating", { p_bus_id: busId })

    if (busRatingError) throw busRatingError

    return busRatingData || 0
  } catch (error) {
    console.error("Error fetching average rating:", error)
    return 0
  }
}
