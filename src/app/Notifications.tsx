import { useState, useEffect } from "react";
import {
  Text,
  View,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Image,
  Platform,
} from "react-native";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { Colors } from "@/src/constants/Colors";
import { Images } from "@/src/constants/Images";
import {
  getNotifications,
  markNotificationAsRead,
} from "@/src/services/APIs/API";
import { useRouter } from "expo-router";
import { useNotification } from "@/src/context/NotificationContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Notifications screen with unread/read tabs
export default function NotificationsScreen() {
  const [unread, setUnread] = useState<any[]>([]);
  const [read, setRead] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"unread" | "read">("unread");
  const router = useRouter();
  const { fetchUnread, decrementUnread } = useNotification();

  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top, Platform.OS === "ios" ? 20 : 0);

  const fetchData = async () => {
    setLoading(true);
    try {
      const resp = await getNotifications();
      if (resp.success) {
        setUnread(resp.data.notifications.unread);
        setRead(resp.data.notifications.read);
        fetchUnread();
      } else {
        setError(resp.message || "Lỗi khi tải thông báo");
      }
    } catch (e: any) {
      setError(e.message || "Lỗi khi tải thông báo");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePress = async (item: any) => {
    if (activeTab === "unread") {
      await markNotificationAsRead(item.id);
      setUnread((prev) => prev.filter((n) => n.id !== item.id));
      setRead((prev) => [item, ...prev]);
      decrementUnread();
    }
    if (item.data?.screen) router.push(item.data.screen);
  };

  const renderItem = ({ item }: { item: any }) => {
    const d = new Date(item.created_at);
    const formattedDate = `${String(d.getHours()).padStart(2, "0")}:${String(
      d.getMinutes()
    ).padStart(2, "0")} ${d.toLocaleDateString("vi-VN")}`;
    return (
      <TouchableOpacity onPress={() => handlePress(item)}>
        <View
          style={[
            styles.notificationItem,
            activeTab === "unread" && styles.unreadItem,
          ]}
        >
          <Image
            source={item.data?.logo ? { uri: item.data.logo } : Images.appLogo}
            style={styles.itemIcon}
          />
          <View style={styles.itemContent}>
            <Text
              style={[
                styles.itemTitle,
                activeTab === "unread" && styles.unreadTitle,
              ]}
            >
              {item.title}
            </Text>
            <Text style={styles.itemBody}>{item.message}</Text>
            <Text style={styles.itemDate}>{formattedDate}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading)
    return (
      <ActivityIndicator
        style={{ flex: 1, justifyContent: "center" }}
        color={Colors.primary}
      />
    );
  if (error)
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { paddingTop: topPadding }]}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.headerButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <FontAwesome5 name="angle-left" style={styles.headerIconRight} />
          </TouchableOpacity>
          <View style={styles.headerTitleWrapper}>
            <Text
              style={styles.headerTitle}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              Thông báo
            </Text>
          </View>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => router.push("/NotificationSettings")}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <FontAwesome5 name="cog" style={styles.headerIconRight} />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === "unread" && styles.tabActive]}
          onPress={() => setActiveTab("unread")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "unread" && styles.tabTextActive,
            ]}
          >
            Chưa đọc ({unread.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === "read" && styles.tabActive]}
          onPress={() => setActiveTab("read")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "read" && styles.tabTextActive,
            ]}
          >
            Đã đọc ({read.length})
          </Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={activeTab === "unread" ? unread : read}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 16 }}
        renderItem={renderItem}
        ListEmptyComponent={() => (
          <Text style={styles.emptyText}>Không có thông báo</Text>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F6FA",
  },
  /* header styles matching Header component */
  header: {
    backgroundColor: Colors.primary,
    width: "100%",
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 56,
    paddingHorizontal: 16,
  },
  placeholderWidth: {
    width: 25,
  },
  headerTitleWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.background,
    textAlign: "center",
  },
  headerButton: {
    padding: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  headerIconRight: {
    color: Colors.background,
    fontSize: 24,
  },
  errorText: {
    flex: 1,
    textAlign: "center",
    color: "red",
    marginTop: 20,
    fontSize: 16,
  },
  emptyText: {
    textAlign: "center",
    color: Colors.inactive,
    marginTop: 20,
    fontSize: 16,
  },
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    marginBottom: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: 14,
    color: "#666",
  },
  tabTextActive: {
    color: Colors.primary,
    fontWeight: "bold",
  },
  notificationItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  unreadItem: {
    backgroundColor: "#eef6ff",
  },
  itemContent: {
    flex: 1,
  },
  itemIcon: {
    width: "20%",
    aspectRatio: 1,
    marginRight: 12,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#222",
  },
  unreadTitle: {
    color: Colors.primary,
  },
  itemBody: {
    fontSize: 14,
    color: "#444",
    marginTop: 4,
  },
  itemDate: {
    fontSize: 12,
    color: "#888",
    marginTop: 8,
    textAlign: "right",
  },
});
