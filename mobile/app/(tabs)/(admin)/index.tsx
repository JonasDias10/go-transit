import { ThemedView } from "@/components/ThemedView";
import { router } from "expo-router";
import { View } from "react-native";
import { Divider, List } from "react-native-paper";

type ItemType = {
  title: string;
  icon: string;
  onPress: VoidFunction;
};

const items: ItemType[] = [
  {
    title: "Gerenciar Ônibus",
    icon: "bus",
    onPress: () => router.push("/(tabs)/(admin)/buses"),
  },
  {
    title: "Gerenciar Paradas",
    icon: "map-marker",
    onPress: () => router.push("/(tabs)/(admin)/stops"),
  },
  {
    title: "Gerenciar Rotas",
    icon: "directions",
    onPress: () => router.push("/(tabs)/(admin)/routes"),
  },
  {
    title: "Gerenciar Usuários",
    icon: "account",
    onPress: () => router.push("/(tabs)/(admin)/users"),
  },
];

export default function AdminScreen() {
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
