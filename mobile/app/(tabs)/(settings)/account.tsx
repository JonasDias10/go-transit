import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { getAuthErrorMessage } from "@/utils/firebaseErrors";
import { router } from "expo-router";
import { FirebaseError } from "firebase/app";
import { updateProfile } from "firebase/auth";
import { useMemo, useState } from "react";
import { Avatar, Button, Card, List, TextInput } from "react-native-paper";

import Toast from "react-native-toast-message";

export default function AccountScreen() {
  const { theme } = useTheme();
  const { signOut, user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || "");

  const nameInvalid = useMemo(() => {
    return !displayName || displayName.length < 3;
  }, [displayName]);

  const onChangeDisplayName = async () => {
    try {
      setLoading(true);
      await updateProfile(user!, { displayName });
    } catch (error) {
      if (error instanceof FirebaseError) {
        const errorCode = error.code;
        const errorMessage = getAuthErrorMessage(errorCode);

        Toast.show({
          type: "error",
          text1: errorMessage,
        });
      }
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView>
      <Card.Title
        title={user?.email}
        subtitle={user?.displayName || user?.email?.substring(0, 10)}
        left={(props) => (
          <Avatar.Text {...props} label={user?.displayName?.substring(0, 2).toLocaleUpperCase() || ""} />
        )}
        style={{
          borderWidth: 1,
          marginHorizontal: 10,
          borderColor: theme.colors.primary,
          borderRadius: 10,
          marginTop: 10,
        }}
      />

      <List.Section>
        <List.Accordion title="Alterar Nome" left={(props) => <List.Icon {...props} icon="account" />}>
          <TextInput
            style={{ marginHorizontal: 10 }}
            value={displayName}
            error={nameInvalid}
            onChangeText={setDisplayName}
          />

          {nameInvalid && (
            <List.Item
              titleStyle={{ color: theme.colors.error }}
              title="Nome deve ter pelo menos 3 caracteres"
              left={(props) => <List.Icon {...props} icon="alert-circle" color={theme.colors.error} />}
            />
          )}

          <Button
            mode="contained"
            onPress={onChangeDisplayName}
            loading={loading}
            style={{ margin: 10, borderRadius: 10 }}
            disabled={nameInvalid}
          >
            Alterar Nome
          </Button>
        </List.Accordion>

        <List.Item
          title="Alterar Senha"
          left={(props) => <List.Icon {...props} icon="lock" />}
          right={(props) => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => router.push("/(tabs)/(settings)/change-password")}
        />

        <List.Item
          title="Sair"
          left={(props) => <List.Icon {...props} icon="logout" />}
          right={(props) => <List.Icon {...props} icon="chevron-right" />}
          onPress={signOut}
        />
      </List.Section>
    </ThemedView>
  );
}
