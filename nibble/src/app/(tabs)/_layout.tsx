import { InitializeDatabase, getDatabase } from "@/database/db";

import AntDesign from "@expo/vector-icons/AntDesign";
import Entypo from "@expo/vector-icons/Entypo";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { GlassView } from "expo-glass-effect";
import { Tabs } from "expo-router";
import { useEffect } from "react";
import { Platform, StyleSheet, View } from "react-native";

export default function TabLayout() {
  // show table
  useEffect(() => {
    const showTables = async () => {
      try {
        await InitializeDatabase();
        const db = await getDatabase();
        const tables = await db.getAllAsync<{ name: string }>(
          "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%';",
        );
        console.log(tables.map((table) => table.name));
      } catch (error) {
        console.error("Could not list database tables:", error);
      }
    };

    void showTables();
  }, []);
  return (
    // headerShown: false = hides the heading for each tab page
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabBarItem,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarActiveTintColor: "#00677d",
        tabBarInactiveTintColor: "#52666b",
        tabBarActiveBackgroundColor: "rgba(0, 180, 216, 0.14)",
        tabBarBackground: () => (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <View style={[StyleSheet.absoluteFill, styles.glassFallback]} />
            {Platform.OS === "ios" && (
              <GlassView
                glassEffectStyle="regular"
                tintColor="#eefcff"
                style={[StyleSheet.absoluteFill, styles.glassBackground]}
              />
            )}
          </View>
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: () => <AntDesign size={25} name="home" color="#001f24" />,
        }}
      />
      <Tabs.Screen
        name="logFood"
        options={{
          title: "Log Food",
          tabBarIcon: () => (
            <Entypo size={25} name="add-to-list" color="#001f24" />
          ),
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: "Analytics",
          tabBarIcon: () => (
            <MaterialCommunityIcons
              size={25}
              name="google-analytics"
              color="#001f24"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: () => (
            <AntDesign size={25} name="profile" color="#001f24" />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    marginTop: 10,
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 8,
    height: 72,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: "transparent",
    borderTopWidth: 0,
    borderRadius: 24,
    elevation: 0,
    shadowColor: "#003843",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
  },
  tabBarItem: {
    marginHorizontal: 3,
    borderRadius: 16,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: "600",
  },
  glassFallback: {
    borderRadius: 24,
    backgroundColor: "rgba(238, 252, 255, 0.88)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.7)",
  },
  glassBackground: {
    borderRadius: 24,
  },
});
