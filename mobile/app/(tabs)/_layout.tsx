import { useEffect } from "react";
import { Redirect, Tabs } from "expo-router";
import { useAuth } from "@/hooks/useAuth";
import { Loading } from "@/components/Loading";
import { TabBarIcon } from "@/components/navigation/TabBarIcon";
import { BottomNavigation } from "react-native-paper";
import { CommonActions } from "@react-navigation/native";
import { USER_BLOCKED } from "@/utils/messages";

import Toast from "react-native-toast-message";

const adminTabs = ["users", "buses", "stops"];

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
  }, [isBlocked, loading]);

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
        name="users"
        options={{
          title: "Usuários",
          headerShown: false,
          tabBarIcon: ({ color, focused }) => <TabBarIcon name={focused ? "people" : "people-outline"} color={color} />,
        }}
      />

      <Tabs.Screen
        name="stops"
        options={{
          title: "Paradas",
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? "close-circle" : "close-circle-outline"} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="buses"
        options={{
          title: "Ônibus",
          headerShown: false,
          tabBarIcon: ({ color, focused }) => <TabBarIcon name={focused ? "bus" : "bus-outline"} color={color} />,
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
