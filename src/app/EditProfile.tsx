import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { FontAwesome } from "@expo/vector-icons";
import { Header } from "@/src/components/Header";
import { Colors } from "@/src/constants/Colors";
import { getProfile, updateProfile } from "@/src/services/APIs/API";
import { useRouter } from "expo-router";

export default function EditProfileScreen() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [birthDateText, setBirthDateText] = useState<string>("");
  const [bio, setBio] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // helper to insert slashes dynamically: DD/MM/YYYY
  const formatDateInput = (input: string): string => {
    const digits = input.replace(/\D/g, "");
    let formatted = "";
    if (digits.length > 0)
      formatted += digits.substring(0, Math.min(2, digits.length));
    if (digits.length >= 3)
      formatted += "/" + digits.substring(2, Math.min(4, digits.length));
    if (digits.length >= 5)
      formatted += "/" + digits.substring(4, Math.min(8, digits.length));
    return formatted;
  };

  useEffect(() => {
    (async () => {
      const resp = await getProfile();
      if (resp.success) {
        const data = resp.data;
        setProfile(data);
        setName(data.name || "");
        setPhone(data.phone || "");
        setAddress(data.address || "");
        const initialDate = data.birth_date
          ? new Date(data.birth_date)
          : new Date();
        setDate(initialDate);
        const dd = String(initialDate.getDate()).padStart(2, "0");
        const mm = String(initialDate.getMonth() + 1).padStart(2, "0");
        const yyyy = initialDate.getFullYear();
        setBirthDateText(`${dd}/${mm}/${yyyy}`);
        setAvatarUri(data.avatar || null);
        setBio(data.bio || "");
      }
      setLoading(false);
    })();
  }, []);

  const pickImage = async () => {
    if (Platform.OS !== "web") {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setAvatarUri(result.assets[0].uri);
    }
  };

 const handleSave = async () => {
  setSaving(true);
  try {
    const parts = birthDateText.split("/");
    const iso =
      parts.length === 3
        ? `${parts[2]}-${parts[1]}-${parts[0]}`
        : date.toISOString().split("T")[0];

    // Prepare data for updateProfile
    const profileData = {
      name,
      phone,
      address,
      birth_date: iso,
      avatar: avatarUri || undefined,
      bio,
    };

    await updateProfile(profileData);
    router.back();
  } catch (e: any) {
    setError("Không thể cập nhật. Vui lòng kiểm tra kết nối.");
  } finally {
    setSaving(false);
  }
};

  if (loading)
    return (
      <ActivityIndicator
        style={{ flex: 1, justifyContent: "center" }}
        color={Colors.primary}
      />
    );

  return (
    <View style={{ flex: 1, backgroundColor: "#F5F6FA" }}>
      <Header title="Chỉnh sửa hồ sơ" showBack />
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity style={styles.avatarWrapper} onPress={pickImage}>
          <Image
            source={
              avatarUri
                ? { uri: avatarUri }
                : require("@/src/assets/images/default-avatar.png")
            }
            style={styles.avatar}
          />
          <Text style={styles.changeText}>Chọn ảnh</Text>
        </TouchableOpacity>
        <View style={styles.field}>
          <Text style={styles.label}>Họ tên</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} />
        </View>
        {/* Bio right under name */}
        <View style={styles.field}>
          <Text style={styles.label}>Bio</Text>
          <TextInput
            style={[styles.input, styles.bioInput]}
            value={bio}
            onChangeText={setBio}
            placeholder="Giới thiệu về bạn"
            multiline
            numberOfLines={3}
            maxLength={150}
          />
          <Text style={styles.charCount}>{bio.length}/150</Text>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Số điện thoại</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Địa chỉ</Text>
          <TextInput
            style={styles.input}
            value={address}
            onChangeText={setAddress}
          />
        </View>
        <View style={styles.field}>
          <View style={styles.labelWithIcon}>
            <Text style={styles.label}>Ngày sinh</Text>
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              style={styles.calendarIcon}
            >
              <FontAwesome name="calendar" size={20} color="black" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.input}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.inputText}>{birthDateText}</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              textColor={Colors.primary}
              onChange={(event, selected) => {
                setShowDatePicker(false);
                if (selected) {
                  setDate(selected);
                  const d = selected;
                  const dd2 = String(d.getDate()).padStart(2, "0");
                  const mm2 = String(d.getMonth() + 1).padStart(2, "0");
                  const yy2 = d.getFullYear();
                  setBirthDateText(`${dd2}/${mm2}/${yy2}`);
                }
              }}
            />
          )}
        </View>
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveText}>{saving ? "Đang lưu..." : "Lưu"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  avatarWrapper: { alignItems: "center", marginBottom: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#ccc" },
  changeText: { marginTop: 8, color: Colors.primary },
  field: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: "bold", color: "black", marginBottom: 4 },
  input: {
    backgroundColor: "#fff",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    color: "#000",
  },
  inputText: {
    fontSize: 16,
    color: "#000",
  },
  labelWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  calendarIcon: { marginLeft: 8 },
  saveButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 6,
    marginTop: 16,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  bioInput: {
    height: 80,
    textAlignVertical: "top",
  },
  charCount: {
    textAlign: "right",
    color: "#888",
    fontSize: 12,
    marginTop: 4,
  },
});
