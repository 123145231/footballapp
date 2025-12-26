import React, { useEffect, useState, useCallback } from "react";
import { RefreshControl } from "react-native";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Header } from "@/src/components/Header";
import { Colors } from "@/src/constants/Colors";
import { getProfile } from "@/src/services/APIs/API";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

export default function ProfileScreen() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Fetch profile data
  const fetchProfileData = useCallback(async () => {
    setLoading(true);
    const resp = await getProfile();
    if (resp.success) setProfile(resp.data);
    setLoading(false);
  }, []);

  // Reload when screen focuses
  useFocusEffect(
    useCallback(() => {
      fetchProfileData();
    }, [fetchProfileData])
  );

  const router = useRouter();

  const handleEdit = () => router.push("/EditProfile");
  const handleChangePassword = () => router.push("/ChangePassword");

  const formattedBirthDate = profile?.birth_date
    ? profile.birth_date.split("-").reverse().join("/")
    : "";

  if (loading && !profile)
    return (
      <ActivityIndicator
        style={{ flex: 1, justifyContent: "center" }}
        color={Colors.primary}
      />
    );

  return (
    <View style={{ flex: 1, backgroundColor: "#F5F6FA" }}>
      <Header title="Hồ sơ" showBack />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchProfileData} />
        }
      >
        <View style={styles.avatarWrapper}>
          <Image
            source={
              profile.avatar
                ? { uri: profile.avatar }
                : require("@/src/assets/images/default-avatar.png")
            }
            style={styles.avatar}
          />
        </View>
        {profile.bio ? (
          <View style={[styles.field, styles.bioContainer]}>
            <Text style={[styles.value, { textAlign: "center" }]}>
              {profile.bio}
            </Text>
          </View>
        ) : null}
        <View style={styles.field}>
          <Text style={styles.label}>Họ tên</Text>
          <Text style={styles.value}>{profile.name}</Text>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{profile.email}</Text>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Số điện thoại</Text>
          <Text style={styles.value}>{profile.phone || ""}</Text>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Địa chỉ</Text>
          <Text style={styles.value}>{profile.address || ""}</Text>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Ngày sinh</Text>
          <Text style={styles.value}>{formattedBirthDate}</Text>
        </View>
        <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
          <Text style={styles.editText}>Chỉnh sửa</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.changePasswordButton}
          onPress={handleChangePassword}
        >
          <Text style={styles.changePasswordText}>Đổi mật khẩu</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  avatarWrapper: { alignItems: "center", marginBottom: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#ccc" },
  field: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: "bold", color: "black", marginBottom: 4 },
  value: { fontSize: 16, color: "#000" },
  editButton: {
    marginTop: 24,
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  editText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  bioContainer: { alignItems: "center" },
  changePasswordButton: {
    marginTop: 12,
    backgroundColor: "green",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  changePasswordText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
