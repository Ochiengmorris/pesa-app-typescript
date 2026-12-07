import { useAuthStore } from "@/context/store/AuthStore";
import { api, getErrorMessage } from "@/lib/api";
import { registerForPushNotificationsAsync } from "@/lib/notifications";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect } from "react";
import { AppState } from "react-native";

// Survives re-mounts, so a tap is only acted on once.
let lastHandledResponseId: string | undefined;

export function usePushNotifications() {
  const setExpoPushToken = useAuthStore((s) => s.setExpoPushToken);
  const fetchData = useAuthStore((s) => s.fetchData);

  // 1. Register this device for the signed-in user.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const token = await registerForPushNotificationsAsync();
      if (!token || cancelled) return;

      if (__DEV__) console.log("Expo push token:", token);
      setExpoPushToken(token);
      try {
        await api.post("/user/pushtoken", { token });
      } catch (error) {
        console.warn("Could not save the push token:", getErrorMessage(error));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [setExpoPushToken]);

  // 2. A notification arrived while the app is open: refresh balance + history.
  useEffect(() => {
    const subscription = Notifications.addNotificationReceivedListener(() => {
      void fetchData({ silent: true });
    });
    return () => subscription.remove();
  }, [fetchData]);

  // 3. The app came back to the foreground: refresh.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void fetchData({ silent: true });
    });
    return () => subscription.remove();
  }, [fetchData]);

  // 4. The user tapped a notification (also covers a cold start).
  const lastResponse = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (!lastResponse) return;
    if (lastResponse.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
      return;
    }

    const responseId = lastResponse.notification.request.identifier;
    if (responseId === lastHandledResponseId) return;
    lastHandledResponseId = responseId;

    const data = lastResponse.notification.request.content.data as
      | { id?: string }
      | undefined;

    if (data?.id) {
      router.push({
        pathname: "/transactions/transaction-history",
        params: { open: data.id },
      });
    } else {
      router.push("/transactions/transaction-history");
    }
  }, [lastResponse]);
}