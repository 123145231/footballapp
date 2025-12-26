import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import * as Notifications from "expo-notifications";
import { getNotifications } from "@/src/services/APIs/API";

interface NotificationContextProps {
  unreadCount: number;
  fetchUnread: () => void;
  decrementUnread: () => void;
}

const NotificationContext = createContext<NotificationContextProps | undefined>(
  undefined
);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnread = async () => {
    try {
      const resp = await getNotifications();
      if (resp?.success) {
        setUnreadCount(resp.data.notifications.unread.length);
      }
    } catch (e) {
      console.error("Error fetching notifications:", e);
    }
  };

  const decrementUnread = () => {
    setUnreadCount((prev) => Math.max(prev - 1, 0));
  };

  useEffect(() => {
    fetchUnread();
    const sub = Notifications.addNotificationReceivedListener(() => {
      fetchUnread();
    });
    return () => sub.remove();
  }, []);

  return (
    <NotificationContext.Provider
      value={{ unreadCount, fetchUnread, decrementUnread }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = (): NotificationContextProps => {
  const context = useContext(NotificationContext);
  if (!context)
    throw new Error("useNotification must be used within NotificationProvider");
  return context;
};
