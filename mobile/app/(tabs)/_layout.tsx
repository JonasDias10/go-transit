import { Loading } from "@/components/Loading";
import { TabBarIcon } from "@/components/navigation/TabBarIcon";
import { useAuth } from "@/hooks/useAuth";
import { USER_BLOCKED } from "@/utils/messages";
import { CommonActions } from "@react-navigation/native";
import { Redirect, Tabs } from "expo-router";
import { useEffect } from "react";
import { BottomNavigation } from "react-native-paper";

import Toast from "react-native-toast-message";

const adminTabs = ["(admin)"];

export default function TabsLayout() {
  const { authenticated, loading, isAdmin, isBlocked, signOut } = useAuth();

  useEffect(() => {
    const handleUserBlocked = () => {
      signOut();

      Toast.show({
        type: "error",
        text1: USER_BLOCKED,
      });
    };

    if (isBlocked && !loading) handleUserBlocked();
  }, [isBlocked, loading, signOut]);

  if (loading) return <Loading />;

  if (!authenticated) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <Tabs
      tabBar={({ navigation, state, descriptors, insets }) => {
        const filteredRoutes = state.routes.filter(({ name }) => {
          if (adminTabs.includes(name)) return isAdmin;

          return true;
        });

        const filteredState = {
          ...state,
          routes: filteredRoutes,
          index: Math.min(state.index, filteredRoutes.length - 1),
        };

        return (
          <BottomNavigation.Bar
            shifting
            navigationState={filteredState}
            safeAreaInsets={insets}
            onTabPress={({ route }) => {
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!event.defaultPrevented) {
                navigation.dispatch({
                  ...CommonActions.navigate(route.name, route.params),
                  target: state.key,
                });
              }
            }}
            renderIcon={({ route, focused, color }) => {
              const { options } = descriptors[route.key];

              if (options.tabBarIcon) {
                return options.tabBarIcon({ focused, color, size: 24 });
              }

              return null;
            }}
            getLabelText={({ route }) => descriptors[route.key].options.title}
          />
        );
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          headerShown: false,
          tabBarIcon: ({ color, focused }) => <TabBarIcon name={focused ? "home" : "home-outline"} color={color} />,
        }}
      />

      <Tabs.Screen
        name="(admin)"
        options={{
          title: "Administração",
          headerShown: false,
          tabBarIcon: ({ color, focused }) => <TabBarIcon name={focused ? "folder" : "folder-outline"} color={color} />,
        }}
      />

      <Tabs.Screen
        name="(settings)"
        options={{
          title: "Definições",
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? "settings" : "settings-outline"} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
