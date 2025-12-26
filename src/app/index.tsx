import { useEffect } from "react";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import SessionStorage from "react-native-session-storage";
import { useRouter } from "expo-router";

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    // Yêu cầu cấp quyền thông báo khi vào app lần đầu
    const requestNotificationPermission = async () => {
      if (Device.isDevice) {
        const { status: existingStatus } =
          await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== "granted") {
          const { status } = await Notifications.requestPermissionsAsync();
          finalStatus = status;
        }
        if (finalStatus !== "granted") {
          // Có thể hiển thị thông báo hoặc xử lý khi người dùng không cấp quyền
          console.log("Permission for notifications not granted");
        }
      }
    };

    const checkAuth = async () => {
      const token = await SessionStorage.getItem("@user_token");
      const timestampStr = await SessionStorage.getItem(
        "@user_token_timestamp"
      );
      const thirtyDays = 30 * 24 * 60 * 60 * 1000;
      if (token && timestampStr) {
        const saved = parseInt(timestampStr, 10);
        if (Date.now() - saved < thirtyDays) {
          router.replace("/(drawer)/(tabs)");
          return;
        }
      }
      // expired or missing
      await SessionStorage.removeItem("@user_token");
      await SessionStorage.removeItem("@user_token_timestamp");
      router.replace("/Login");
    };

    requestNotificationPermission();
    checkAuth();
  }, []);

  return null;
}
