import { CustomDialog } from "@/components/CustomDialog";
import { DefaultZeroState } from "@/components/DefaultZeroState";
import { Loading } from "@/components/Loading";
import { ThemedView } from "@/components/ThemedView";
import { UserForm } from "@/components/UserForm";
import { useModalManager } from "@/hooks/useModalManager";
import { useTheme } from "@/hooks/useTheme";
import { blockUser, getAllUsers } from "@/services/userService";
import { Role, UserType } from "@/types/user";
import { USER_BLOCKED_ERROR, USER_BLOCKED_SUCCESS } from "@/utils/messages";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { FlatList, View } from "react-native";
import { IconButton, List, Searchbar, Text } from "react-native-paper";
import Toast from "react-native-toast-message";

const roleLabels: Record<Role, string> = {
  admin: "Administrador",
  user: "Usuário",
  driver: "Motorista",
};

export default function UsersScreen() {
  const { activeData, closeDeleteModal, isDeleteModalOpen, openDeleteModal, closeModal, isModalOpen, openModal } =
    useModalManager<UserType>();

  const { theme } = useTheme();

  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<UserType[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isBlocking, setIsBlocking] = useState(false);

  useEffect(() => {
    setLoading(true);

    const fetchUsers = async () => {
      try {
        const data = await getAllUsers();

        setUsers(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    if (searchQuery) {
      return users.filter(
        (user) =>
          user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          roleLabels[user.role].toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    return users;
  }, [searchQuery, users]);

  const handleConfirmBlockUser = async () => {
    if (activeData) {
      try {
        setIsBlocking(true);

        await blockUser(activeData.id, !activeData.blocked);

        setUsers((prev) => prev.map((u) => (u.id === activeData.id ? { ...u, blocked: !u.blocked } : u)));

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
      } finally {
        setIsBlocking(false);
      }
    }

    closeDeleteModal();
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
          <IconButton icon="pencil" size={22} onPress={() => openModal(user)} style={{ marginRight: 4 }} />
          <IconButton icon="block-helper" size={22} onPress={() => openDeleteModal(user)} />
        </View>
      )}
    />
  );

  if (loading) return <Loading />;

  if (users.length === 0) {
    return <DefaultZeroState title="Nenhum usuário cadastrado!" />;
  }

  return (
    <ThemedView style={{ paddingVertical: 20, paddingHorizontal: 10 }}>
      <Searchbar
        placeholder="Pesquisar usuários"
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={{ marginBottom: 10, borderRadius: 8, marginTop: 0 }}
      />

      <FlatList
        data={filteredUsers}
        renderItem={({ item }) => renderItem(item)}
        keyExtractor={(item) => item.email}
        onEndReached={() => {}}
        onEndReachedThreshold={0.1}
      />

      <CustomDialog
        visible={isModalOpen}
        onDismiss={closeModal}
        title="Editar Usuário"
        content={<UserForm user={activeData} onCloseForm={closeModal} setUsers={setUsers} />}
        actions={[]}
      />

      <CustomDialog
        visible={isDeleteModalOpen}
        onDismiss={closeDeleteModal}
        title="Bloquear Usuário"
        content={<Text>Tem certeza que deseja bloquear o usuário {activeData?.name}?</Text>}
        actions={[
          {
            label: "Cancelar",
            onPress: closeDeleteModal,
            mode: "outlined",
          },
          {
            label: activeData?.blocked ? "Desbloquear" : "Bloquear",
            isLoading: isBlocking,
            onPress: handleConfirmBlockUser,
            mode: "contained",
          },
        ]}
      />
    </ThemedView>
  );
}
