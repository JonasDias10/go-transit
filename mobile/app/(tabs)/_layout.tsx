import { useAuth } from "@/auth/use-auth"
import { TabBarIcon } from "@/components/navigation"
import { Loading } from "@/components/ui/loading"
import { CommonActions } from "@react-navigation/native"
import { Redirect, Tabs } from "expo-router"
import { BottomNavigation } from "react-native-paper"

const adminTabs = ["(admin)"]

export default function TabsLayout() {
  const { authenticated, loading, isAdmin } = useAuth()

  if (loading) return <Loading />

  if (!authenticated) return <Redirect href="/(auth)/sign-in" />

  return (
    <Tabs
      safeAreaInsets={{ bottom: 0 }}
      tabBar={({ navigation, state, descriptors, insets }) => {
        const filteredRoutes = state.routes.filter(({ name }) => {
          if (adminTabs.includes(name)) return isAdmin

          return true
        })

        const filteredState = {
          ...state,
          routes: filteredRoutes,
          index: Math.min(state.index, filteredRoutes.length - 1),
        }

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
              })

              if (!event.defaultPrevented) {
                navigation.dispatch({
                  ...CommonActions.navigate(route.name, route.params),
                  target: state.key,
                })
              }
            }}
            renderIcon={({ route, focused, color }) => {
              const { options } = descriptors[route.key]

              if (options.tabBarIcon) {
                return options.tabBarIcon({ focused, color, size: 20 })
              }

              return null
            }}
            getLabelText={({ route }) => descriptors[route.key].options.title}
          />
        )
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
  )
}
