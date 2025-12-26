import { useState, useEffect, useRef } from "react";
import { Platform } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  date: string;
  /** custom notification type */
  type?: string;
  /** custom color for notification (e.g. accent strip) */
  color?: string;
  /** URL or asset name for icon */
  icon?: string;
};

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    // Extract custom data fields from notification payload
    const { type, color, sound, icon } = notification.request.content.data as {
      type?: string;
      color?: string;
      sound?: string;
      icon?: string;
    };
    return {
      shouldShowAlert: true,
      shouldPlaySound: !!sound,
      shouldSetBadge: false,
      // Use HIGH priority for Android notifications
      priority: Notifications.AndroidNotificationPriority.HIGH,
      sound: sound || "default",
    };
  },
});

async function registerForPushNotificationsAsync() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }
  if (Device.isDevice) {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== "granted") {
      console.error("Permission not granted for push notifications");
      return null;
    }
    const tokenData = await Notifications.getDevicePushTokenAsync();
    return tokenData.data;
  } else {
    console.error("Must use physical device for push notifications");
    return null;
  }
}

export function usePushNotifications() {
  const [expoPushToken, setExpoPushToken] = useState<string>("");
  const [notificationsList, setNotificationsList] = useState<
    NotificationItem[]
  >([]);
  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();

  useEffect(() => {
    registerForPushNotificationsAsync()
      .then((token) => token && setExpoPushToken(token))
      .catch((err) => console.error(err));

    notificationListener.current =
      Notifications.addNotificationReceivedListener((notif) => {
        const { title, body, data } = notif.request.content;
        const { type, color, icon } = data as {
          type?: string;
          color?: string;
          icon?: string;
        };
        setNotificationsList((prev) => [
          {
            id: Date.now().toString(),
            title: title ?? "",
            body: body ?? "",
            date: new Date().toLocaleString(),
            type,
            color,
            icon,
          },
          ...prev,
        ]);
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        // Navigate based on notification data
        const data = response.notification.request.content.data as any;
        if (data?.screen && data?.params) {
          router.push({ pathname: data.screen, params: data.params });
          console.log("Navigating to:", data.screen, data.params);
        } else if (data?.screen) {
          router.push(data.screen);
          console.log("Navigating to:", data.screen);
        }
      });

    return () => {
      notificationListener.current &&
        Notifications.removeNotificationSubscription(
          notificationListener.current
        );
      responseListener.current &&
        Notifications.removeNotificationSubscription(responseListener.current);
    };
  }, []);

  return { expoPushToken, notificationsList };
}
