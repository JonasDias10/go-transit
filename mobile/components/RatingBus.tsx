import { useRating } from "@/hooks/useRating";
import { useTheme } from "@/hooks/useTheme";
import { View } from "react-native";
import { ActivityIndicator, Text } from "react-native-paper";
import StarRating from "react-native-star-rating-widget";

type Props = {
  busId: string;
};

export function RatingBus({ busId }: Props) {
  const { theme } = useTheme();

  const { rating, handleRating, loading } = useRating(busId);

  const renderRating = (
    <StarRating maxStars={5} starSize={30} enableHalfStar={false} rating={rating} onChange={handleRating} />
  );

  const renderLoading = <ActivityIndicator size="small" color={theme.colors.primary} />;

  return (
    <View
      style={{
        justifyContent: "center",
        alignItems: "center",
        marginTop: 10,
        paddingVertical: 4,
        paddingHorizontal: 6,
      }}
    >
      <Text variant="bodyLarge">Avaliar Ônibus</Text>

      {loading ? renderLoading : renderRating}
    </View>
  );
}
