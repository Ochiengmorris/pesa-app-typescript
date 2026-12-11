import NeoTabBar from "@/components/NeoTabBar";
import { usePushNotifications } from "@/hooks/UsePushNotifications";
import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";

const TabsLayout = () => {
  usePushNotifications();

  return (
    <>
      <Tabs
        tabBar={() => <NeoTabBar  />}
        screenOptions={{ headerShown: false }}
      >
        {/* Keep every tab declared: as of SDK 58, Tabs only shows declared screens. */}
        <Tabs.Screen name="home" options={{ title: "Home" }} />
        <Tabs.Screen name="wallet" options={{ title: "My Wallet" }} />
        <Tabs.Screen name="bills" options={{ title: "Bills" }} />
        <Tabs.Screen name="analytics" options={{ title: "Analytics" }} />
        <Tabs.Screen name="profile" options={{ title: "Profile" }} />
      </Tabs>
      <StatusBar style="dark" />
    </>
  );
};

export default TabsLayout;