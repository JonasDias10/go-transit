import { useEffect, useMemo, useState } from "react";
import { FlatList, View } from "react-native";
import { Searchbar, List, Text, IconButton } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";
import { getAllUsers, blockUser } from "@/services/userService";
import { Ionicons } from "@expo/vector-icons";
import { UserType } from "@/types/user";
import { useTheme } from "@/hooks/useTheme";
import { Loading } from "@/components/Loading";
import { CustomDialog } from "@/components/CustomDialog";
import { USER_BLOCKED_ERROR, USER_BLOCKED_SUCCESS } from "@/utils/messages";
import { UserForm } from "@/components/UserForm";

import Toast from "react-native-toast-message";

const roleLabels: Record<string, string> = {
  admin: "Administrador",
  user: "Usuário",
};

export default function UsersScreen() {
  const { theme } = useTheme();

  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<UserType[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalVisibleModify, setModalVisibleModify] = useState(false);
  const [modalVisibleBlock, setModalVisibleBlock] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserType | undefined>(undefined);

  useEffect(() => {
    setLoading(true);

    const fetchUsers = async () => {
      const data = await getAllUsers();
      setUsers(data);

      setLoading(false);
    };

    fetchUsers();
  }, []);

  const onSearchQueryChange = (query: string) => {
    setSearchQuery(query);
  };

  const filteredUsers = useMemo(() => {
    if (searchQuery) {
      return users.filter(
        (user) =>
          user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.email.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    return users;
  }, [searchQuery, users]);

  const handleEditUser = (user: UserType) => {
    setSelectedUser(user);
    setModalVisibleModify(true);
  };

  const handleCloseModalModify = () => {
    setSelectedUser(undefined);
    setModalVisibleModify(false);
  };

  const handleBlockUser = (user: UserType) => {
    setSelectedUser(user);
    setModalVisibleBlock(true);
  };

  const handleCloseModalBlock = () => {
    setSelectedUser(undefined);
    setModalVisibleBlock(false);
  };

  const handleConfirmBlockUser = async () => {
    if (selectedUser) {
      try {
        await blockUser(selectedUser.id);

        setUsers((prev) => prev.map((u) => (u.id === selectedUser.id ? { ...u, blocked: !u.blocked } : u)));

        Toast.show({
          type: "success",
          text1: USER_BLOCKED_SUCCESS,
        });
      } catch (error) {
        console.error(error);

        Toast.show({
          type: "error",
          text1: USER_BLOCKED_ERROR,
        });
      }
    }

    handleCloseModalBlock();
  };

  const renderItem = (user: UserType) => (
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
      description={
        <View>
          <Text variant="bodyMedium">{user.email}</Text>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
            <Text variant="bodyMedium">{user.blocked ? "Bloqueado" : "Ativo"}</Text>

            <Ionicons name={user.blocked ? "lock-closed" : "lock-open"} size={16} color="black" />
          </View>
        </View>
      }
      left={(props) => <List.Icon {...props} icon="account" />}
      right={() => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <IconButton icon="pencil" size={22} onPress={() => handleEditUser(user)} style={{ marginRight: 4 }} />
          <IconButton icon="block-helper" size={22} onPress={() => handleBlockUser(user)} />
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

      <CustomDialog
        visible={modalVisibleModify}
        onDismiss={handleCloseModalModify}
        title="Modificar Usuário"
        content={<UserForm user={selectedUser} onCloseForm={handleCloseModalModify} setUsers={setUsers} />}
        actions={[]}
      />

      <CustomDialog
        visible={modalVisibleBlock}
        onDismiss={handleCloseModalBlock}
        title="Bloquear Usuário"
        content={<Text>Tem certeza que deseja bloquear o usuário {selectedUser?.name}?</Text>}
        actions={[
          {
            label: "Cancelar",
            onPress: handleCloseModalBlock,
            mode: "outlined",
          },
          {
            label: "Bloquear",
            onPress: handleConfirmBlockUser,
            mode: "contained",
          },
        ]}
      />
    </ThemedView>
  );
}
