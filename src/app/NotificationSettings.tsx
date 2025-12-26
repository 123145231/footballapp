import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Switch,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Colors } from "@/src/constants/Colors";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
  GlobalSettings,
} from "@/src/services/APIs/API";
import { useRouter } from "expo-router";
import { Header } from "@/src/components/Header";

const globalLabels: Record<keyof GlobalSettings, string> = {
  team_news: "Tin tức đội bóng",
  match_reminders: "Nhắc nhở trận đấu",
  competition_news: "Tin tức giải đấu",
  match_score: "Cập nhật tỷ số",
};

export default function NotificationSettings() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [prefs, setPrefs] = useState<{
    global_settings: GlobalSettings;
  }>({
    global_settings: {
      team_news: false,
      match_reminders: false,
      competition_news: false,
      match_score: false,
    },
  });

  useEffect(() => {
    (async () => {
      try {
        const resp = await getNotificationPreferences();
        if (resp.success) {
          const { global_settings } = resp.data;
          setPrefs({
            global_settings,
          });
        }
      } catch (e) {
        console.error("Fetch preferences error:", e);
      }
      setLoading(false);
    })();
  }, []);

  const toggleGlobal = (key: keyof GlobalSettings) => {
    setPrefs((p) => ({
      ...p,
      global_settings: { ...p.global_settings, [key]: !p.global_settings[key] },
    }));
  };

  const onSave = async () => {
    setLoading(true);
    try {
      await updateNotificationPreferences({
        global_settings: prefs.global_settings,
      });
      router.back();
    } catch (e) {
      console.error("Update preferences error:", e);
    }
    setLoading(false);
  };

  if (loading)
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Đang tải...</Text>
      </View>
    );

  return (
    <>
      <Header
        title="Cài đặt thông báo"
        showBack
        onBackPress={() => router.back()}
      />
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={styles.sectionTitle}>Cài đặt chung</Text>
          {Object.entries(prefs.global_settings).map(([key, val]) => (
            <View style={styles.row} key={key}>
              <Text style={styles.label}>
                {globalLabels[key as keyof GlobalSettings]}
              </Text>
              <Switch
                value={val}
                onValueChange={() => toggleGlobal(key as keyof GlobalSettings)}
                trackColor={{ true: Colors.primary }}
              />
            </View>
          ))}

          <TouchableOpacity style={styles.saveButton} onPress={onSave}>
            <Text style={styles.saveButtonText}>Lưu thay đổi</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    color: Colors.primary,
  },
  body: { flexGrow: 1 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 12,
    color: Colors.primary,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  label: { fontSize: 16 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { fontSize: 16, color: Colors.primary },
  saveButton: {
    alignSelf: "center",
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    marginVertical: 16,
  },
  saveButtonText: {
    color: Colors.background,
    fontSize: 16,
    fontWeight: "bold",
  },
});
