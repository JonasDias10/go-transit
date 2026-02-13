import { BusesBookmarks, StopsBookmarks } from "@/components/bookmarks"
import { ThemedView } from "@/components/ui"
import { ScrollView } from "react-native"

export default function BookmarksScreen() {
  return (
    <ThemedView>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <StopsBookmarks />

        <BusesBookmarks />
      </ScrollView>
    </ThemedView>
  )
}
