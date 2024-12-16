import { useEffect, useState } from "react";
import { FlatList, View } from "react-native";
import { Searchbar, List, Text, IconButton, Dialog, Portal, Button } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";
import { getAllUsers } from "@/services/userService";
import { User } from "@/types/user";
import { useTheme } from "@/hooks/useTheme";
import { Loading } from "@/components/Loading";

const roleLabels: Record<string, string> = {
  admin: "Administrador",
  user: "Usuário",
};

export default function UsersScreen() {
  const { theme } = useTheme();

  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  useEffect(() => {
    setLoading(true);

    const fetchUsers = async () => {
      const data = await getAllUsers();
      setUsers(data);
      setFilteredUsers(data);

      setLoading(false);
    };

    fetchUsers();
  }, []);

  const onSearchQueryChange = (query: string) => {
    setSearchQuery(query);

    if (!query) {
      return setFilteredUsers(users);
    }

    const filtered = users.filter(
      (user) =>
        user.name.toLowerCase().includes(query.toLowerCase()) || user.email.toLowerCase().includes(query.toLowerCase()),
    );

    setFilteredUsers(filtered);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setSelectedUser(null);
    setModalVisible(false);
  };

  const handleDeleteUser = (user: User) => {};

  const renderItem = (user: User) => (
    <List.Item
      style={{
        borderColor: theme.colors.elevation.level5,
        borderWidth: 1,
        marginBottom: 5,
        borderRadius: 10,
        flexDirection: "row",
        justifyContent: "space-between",
      }}
      title={`${user.name} - ${roleLabels[user.role]}`}
      description={`${user.email}`}
      left={(props) => <List.Icon {...props} icon="account" />}
      right={() => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <IconButton icon="pencil" size={22} onPress={() => handleEditUser(user)} style={{ marginRight: 4 }} />
          <IconButton icon="delete" size={22} onPress={() => handleDeleteUser(user)} />
        </View>
      )}
    />
  );

  if (loading) return <Loading />;

  return (
    <ThemedView style={{ paddingVertical: 20, paddingHorizontal: 10 }}>
      <Searchbar
        placeholder="Pesquisar usuários"
        onChangeText={onSearchQueryChange}
        value={searchQuery}
        style={{ marginBottom: 10, borderRadius: 8 }}
      />

      <FlatList
        data={filteredUsers}
        renderItem={({ item }) => renderItem(item)}
        keyExtractor={(item) => item.email}
        onEndReached={() => {}}
        onEndReachedThreshold={0.1}
      />

      <Portal>
        <Dialog visible={modalVisible} onDismiss={handleCloseModal}>
          <Dialog.Title>Editar Usuário</Dialog.Title>
          <Dialog.Content>
            <Text>Editar informações do usuário {selectedUser?.name}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={handleCloseModal}>Fechar</Button>
            <Button onPress={() => {}}>Salvar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ThemedView>
  );
}
