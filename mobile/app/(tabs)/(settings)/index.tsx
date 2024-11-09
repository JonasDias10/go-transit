import { ThemedView } from "@/components/ThemedView";
import { View } from "react-native";
import { Divider, List } from "react-native-paper";
import { router } from "expo-router";

type ItemType = {
  title: string;
  icon: string;
  onPress: () => void;
};

const items: ItemType[] = [
  {
    title: "Minha Conta",
    icon: "account-box",
    onPress: () => router.push("/(tabs)/(settings)/account"),
  },
  {
    title: "Favoritos",
    icon: "heart",
    onPress: () => router.push("/(tabs)/(settings)/bookmarks"),
  },
  {
    title: "Avaliar",
    icon: "star",
    onPress: () => {},
  },
  {
    title: "Meu App",
    icon: "bookmark",
    onPress: () => router.push("/(tabs)/(settings)/app-settings"),
  },
];

export default function SettingsScreen() {
  return (
    <ThemedView>
      <List.Section>
        {items.map((item) => (
          <View key={item.title}>
            <List.Item
              key={item.title}
              title={item.title}
              left={(props) => <List.Icon {...props} icon={item.icon} />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={item.onPress}
            />
            <Divider />
          </View>
        ))}
      </List.Section>
    </ThemedView>
  );
}
