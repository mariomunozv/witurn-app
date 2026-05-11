import React from "react";
import { Tabs, useSegments } from "expo-router";
import { Platform } from "react-native";
import { View } from "react-native";
import { Colors } from "@/constants/Colors";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import SymbolBlue from "@assets/symbol/blue/cmyk.svg"
import SymbolPurple from "@assets/symbol/purple/pantone.svg"
import Symbol from "@assets/symbol/fill.svg"
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppCarIcon, AppProfileIcon } from "@/components/ui/icons/BrandIcons";

export default function TabLayout() {
  const insets = useSafeAreaInsets()
  const segments = useSegments();
  const activeTab =
    segments.find((segment) => segment === "shiftgroups" || segment === "w" || segment === "account") ?? "w";
  const colors = Colors.light;
  const baseHeight = Platform.OS === 'android' ? hp(6.9) : hp(6.3);
  const tabBarTopPadding = Platform.OS === 'android' ? 8 : 6;
  const tabBarBottomPadding = Math.max(insets.bottom, Platform.OS === 'android' ? 8 : 6);
  const tabBarHeight = baseHeight + tabBarTopPadding + tabBarBottomPadding;
  const middleTabIconOffsetY = Platform.OS === 'android' ? 10 : 9;
  const isShiftGroups = activeTab === "shiftgroups";

  // Icono activo depende del fondo; icono inactivo siempre blanco
  const ActiveMiddleIcon = isShiftGroups ? SymbolPurple : SymbolBlue;

  // Base palette
  const TAB_PURPLE_BG = "#2E1F2F"; // morado oscuro (Home / Perfil)
  const SHIFT_BLUE_BG = colors?.shiftcolor ?? "#22B3FF";

  // Computed tab bar colors
  let tabBarBackgroundColor = TAB_PURPLE_BG;
  let tabBarActiveTintColor = colors?.white ?? "#FFFFFF";
  let tabBarInactiveTintColor = colors?.white ?? "#FFFFFF";

  if (isShiftGroups) {
    tabBarBackgroundColor = SHIFT_BLUE_BG;
    tabBarActiveTintColor = "#000000"; // activo Turnos sobre fondo azul
    tabBarInactiveTintColor = "#FFFFFF"; // inactivos en blanco sobre fondo azul
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarInactiveTintColor: tabBarInactiveTintColor,
        tabBarActiveTintColor: tabBarActiveTintColor,
        tabBarStyle: {
          backgroundColor: tabBarBackgroundColor,
          borderTopWidth: 0,
          height: tabBarHeight,
          paddingTop: tabBarTopPadding,
          paddingBottom: tabBarBottomPadding,
        },
        tabBarItemStyle: {
          justifyContent: "center",
          alignItems: "center",
          paddingVertical: 2,
        },
        tabBarLabelStyle: {
          fontFamily: "Roobert-Medium",
          fontSize: 12,
          marginTop: 3,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="shiftgroups"
        options={{
          title: "Turnos",
          tabBarIcon: ({ color }) => (
            <AppCarIcon size={30} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="w"
        options={{
          title: undefined,
          tabBarLabel: () => null,
          tabBarIcon: ({ focused }) => {
            const IconComponent = focused ? ActiveMiddleIcon : Symbol;
            const iconColor = focused ? undefined : "#FFFFFF";

            return (
              <View
                style={{
                  width: 64,
                  height: 62,
                  justifyContent: "center",
                  alignItems: "center",
                  transform: [{ translateY: middleTabIconOffsetY }],
                }}
              >
                <IconComponent
                  width={56}
                  height={56}
                  color={iconColor}
                  fill={iconColor}
                />
              </View>
            );
          },
        }}
      />
      {/* <Tabs.Screen
        name="activity"
        options={{
          title: 'Actividad',
          headerShown: false,
          tabBarIcon: ({ color }) => <Ionicons size={30} name="time-outline" color={color} />,
        }}
      /> */}
      <Tabs.Screen
        name="account"
        options={{
          title: "Perfil",
          headerShown: false,
          tabBarIcon: ({ color }) => <AppProfileIcon size={34} color={color} />,
        }}
      />
    </Tabs>
  );
}
