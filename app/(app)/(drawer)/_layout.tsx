import React from "react";
import { Drawer } from "expo-router/drawer";
import { useWindowDimensions } from "react-native";
import AppDrawer from "@/components/ui/Drawer";

export default function DrawerLayout() {
  const { width } = useWindowDimensions();
  const drawerWidth = width < 768 ? "100%" : Math.min(420, width * 0.42);

  return (
    <Drawer
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          width: drawerWidth,
        },
      }}
      drawerContent={(props) => <AppDrawer {...props} />}
    >
      <Drawer.Screen
        name="(tabs)"
      />
      <Drawer.Screen
        name="notifications"
      />
      <Drawer.Screen
        name="myaccount"
      />
      <Drawer.Screen
        name="howitworks"
      />
      <Drawer.Screen
        name="help"
      />
      <Drawer.Screen
        name="security"
      />
      <Drawer.Screen name="invite" />
    </Drawer>
  );
}
