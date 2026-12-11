import { useAuthStore } from "@/context/store/AuthStore";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Show notifications while the app is open, but only for a signed-in user.
Notifications.setNotificationHandler({
  handleNotification: async () => {
    const signedIn = useAuthStore.getState().authState.authenticated;
    return {
      shouldShowBanner: signedIn,
      shouldShowList: signedIn,
      shouldPlaySound: signedIn,
      shouldSetBadge: false,
    };
  },
});

/** Asks for permission and returns this device's Expo push token. */
export async function registerForPushNotificationsAsync(): Promise<
  string | undefined
> {
  if (!Device.isDevice) {
    console.log("Push notifications need a physical device.");
    return;
  }

  // Android 13+ needs the channel to exist BEFORE asking for permission.
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#F26A0C",
    });
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== "granted") {
    finalStatus = (await Notifications.requestPermissionsAsync()).status;
  }
  if (finalStatus !== "granted") {
    console.log("Notification permission was not granted.");
    return;
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    return data;
  } catch (error) {
    console.warn("Failed to get the Expo push token", error);
  }
}