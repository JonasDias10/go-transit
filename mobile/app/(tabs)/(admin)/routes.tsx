import { CustomDialog } from "@/components/CustomDialog";
import { DefaultZeroState } from "@/components/DefaultZeroState";
import { Loading } from "@/components/Loading";
import { RouteForm } from "@/components/RouteForm";
import { ThemedView } from "@/components/ThemedView";
import { useModalManager } from "@/hooks/useModalManager";
import { useRoutes } from "@/hooks/useRoutes";
import { deleteRoute } from "@/services/routeService";
import { Route } from "@/types/route";
import { ROUTE_DELETED_ERROR, ROUTE_DELETED_SUCCESS } from "@/utils/messages";
import { useMutation } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { FAB, IconButton, List, Searchbar, Text } from "react-native-paper";

import Toast from "react-native-toast-message";

export default function RoutesScreen() {
  const { activeData, closeDeleteModal, isDeleteModalOpen, openDeleteModal, closeModal, isModalOpen, openModal } =
    useModalManager<Route>();

  const [searchQuery, setSearchQuery] = useState("");

  const { routes, loadingRoutes, refetchRoutes } = useRoutes();

  const deleteMutation = useMutation({
    mutationFn: (routeId: string) => deleteRoute(routeId),
    onSuccess: () => {
      refetchRoutes();

      Toast.show({
        type: "success",
        text1: ROUTE_DELETED_SUCCESS,
      });

      closeDeleteModal();
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: ROUTE_DELETED_ERROR,
      });
    },
  });

  const filteredRoutes = useMemo(() => {
    if (!searchQuery) return routes;

    return routes.filter((route) => route.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [searchQuery, routes]);

  const handleConfirmDelete = useCallback(() => {
    deleteMutation.mutate(activeData!.id);
  }, [activeData, deleteMutation]);

  const handleCloseModal = useCallback(() => {
    closeModal();
    refetchRoutes();
  }, [closeModal, refetchRoutes]);

  const renderItem = (route: Route) => (
    <List.Item
      style={{
        borderColor: "#E0E0E0",
        borderWidth: 1,
        marginBottom: 5,
        borderRadius: 10,
        flexDirection: "row",
        justifyContent: "space-between",
      }}
      title={route.name}
      left={(props) => <List.Icon {...props} icon="bus" />}
      right={() => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <IconButton icon="pencil" size={22} onPress={() => openModal(route)} style={{ marginRight: 4 }} />
          <IconButton icon="delete" size={22} onPress={() => openDeleteModal(route)} />
        </View>
      )}
    />
  );

  const renderForm = (
    <CustomDialog
      visible={isModalOpen}
      onDismiss={closeModal}
      title={activeData ? "Editar Rota" : "Nova Rota"}
      content={<RouteForm route={activeData} onCloseForm={handleCloseModal} />}
      actions={[]}
    />
  );

  if (loadingRoutes) return <Loading />;

  if (routes.length === 0) {
    return (
      <DefaultZeroState
        title="Nenhuma rota cadastrada!"
        children={
          <View>
            {renderForm}
            <FAB icon="plus" style={styles.fab} onPress={() => openModal()} />
          </View>
        }
      />
    );
  }

  return (
    <ThemedView style={{ paddingVertical: 20, paddingHorizontal: 10 }}>
      <Searchbar
        placeholder="Pesquisar rotas"
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={{ marginBottom: 10, borderRadius: 8 }}
      />

      <FlatList
        data={filteredRoutes}
        renderItem={({ item }) => renderItem(item)}
        keyExtractor={(item) => item.id}
        onEndReached={() => {}}
        onEndReachedThreshold={0.1}
      />

      {renderForm}

      <CustomDialog
        visible={isDeleteModalOpen}
        onDismiss={closeDeleteModal}
        title="Excluir Rota"
        content={<Text>Tem certeza que deseja excluir essa rota?</Text>}
        actions={[
          {
            label: "Cancelar",
            onPress: closeDeleteModal,
            mode: "outlined",
          },
          {
            label: "Excluir",
            isLoading: deleteMutation.isPending,
            onPress: handleConfirmDelete,
            mode: "contained",
          },
        ]}
      />

      <FAB icon="plus" style={styles.fab} onPress={() => openModal()} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 0,
  },
});
