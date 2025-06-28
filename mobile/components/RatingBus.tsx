import { db } from "@/config/firebase";
import { useRating } from "@/hooks/useRating";
import { useTheme } from "@/hooks/useTheme";
import { REVIEWS_COLLECTION_NAME } from "@/services/collections";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { ActivityIndicator, Text } from "react-native-paper";
import StarRating from "react-native-star-rating-widget";

type Props = {
  busId: string;
};

export function RatingBus({ busId }: Props) {
  const { theme } = useTheme();

  const [loadingAvg, setLoadingAvg] = useState(true);
  const [avgRating, setAvgRating] = useState(0);

  useEffect(() => {
    const q = query(collection(db, REVIEWS_COLLECTION_NAME), where("busId", "==", busId));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const ratings = snapshot.docs.map((doc) => doc.data().rating);

        const sum = ratings.reduce((acc, rating) => acc + rating, 0);
        const avg = ratings.length > 0 ? sum / ratings.length : 0;

        setAvgRating(avg);
        setLoadingAvg(false);
      },
      (error) => {
        console.error("Error listening to ratings:", error);
        setLoadingAvg(false);
      },
    );

    return () => unsubscribe();
  }, [busId]);

  const { rating, handleRating, loading } = useRating(busId);

  const renderRating = (
    <View style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
      <StarRating maxStars={5} starSize={30} enableHalfStar={false} rating={rating} onChange={handleRating} />

      <Text variant="bodyLarge" style={{ marginTop: 5 }}>
        Classificação Geral - {avgRating.toFixed(1)}
      </Text>
    </View>
  );

  const renderLoading = <ActivityIndicator size="small" color={theme.colors.primary} />;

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
      {loading || loadingAvg ? renderLoading : renderRating}
    </View>
  );
}
