import React, { useEffect, useState } from "react";
import { DataTable, Text } from "react-native-paper";
import { ThemedView } from "@/components/ThemedView";
import { getAllUsers } from "@/services/userService";
import { User } from "@/types/user";
import { useAuth } from "@/hooks/useAuth";

export default function UsersScreen() {
  const { isAdmin } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState<number>(0);
  const [numberOfItemsPerPageList] = useState([5, 10, 15]);
  const [itemsPerPage, onItemsPerPageChange] = useState(numberOfItemsPerPageList[0]);

  const from = page * itemsPerPage;
  const to = Math.min((page + 1) * itemsPerPage, users.length);

  useEffect(() => {
    const fetchUsers = async () => {
      const data = await getAllUsers();
      setUsers(data);
    };

    fetchUsers();
  }, []);

  useEffect(() => {
    setPage(0);
  }, [itemsPerPage]);

  return (
    <ThemedView style={{ flex: 1, padding: 10 }}>
      <Text variant="titleMedium" style={{ marginBottom: 10 }}>
        Usuários
      </Text>

      <DataTable>
        <DataTable.Header>
          <DataTable.Title>Nome</DataTable.Title>
          <DataTable.Title>Email</DataTable.Title>
          <DataTable.Title>Função</DataTable.Title>
        </DataTable.Header>

        {users.slice(from, to).map((user) => (
          <DataTable.Row key={user.email}>
            <DataTable.Cell>{user.name}</DataTable.Cell>
            <DataTable.Cell>{user.email}</DataTable.Cell>
            <DataTable.Cell>{user.role.toLocaleUpperCase()}</DataTable.Cell>
          </DataTable.Row>
        ))}

        <DataTable.Pagination
          page={page}
          numberOfPages={Math.ceil(users.length / itemsPerPage)}
          onPageChange={(page) => setPage(page)}
          label={`${from + 1}-${to} de ${users.length}`}
          numberOfItemsPerPageList={numberOfItemsPerPageList}
          numberOfItemsPerPage={itemsPerPage}
          onItemsPerPageChange={onItemsPerPageChange}
          selectPageDropdownLabel={"Itens por página"}
        />
      </DataTable>
    </ThemedView>
  );
}
