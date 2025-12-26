import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from "react-native";
import { Colors } from "@/src/constants/Colors";
import { isValidPassword } from "@/src/services/Validations/Validations";
import { resetPassword } from "@/src/services/APIs/API";
import { useRouter, useLocalSearchParams } from "expo-router";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { Header } from "@/src/components/Header";

const ResetPasswordScreen = () => {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

  const isValidForm = () =>
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password === confirmPassword &&
    isValidPassword(password);

  const handleReset = async () => {
    if (password !== confirmPassword) {
      Alert.alert("Lỗi", "Mật khẩu nhập lại không khớp.");
      return;
    }
    if (!isValidPassword(password)) {
      Alert.alert(
        "Lỗi",
        "Mật khẩu phải chứa 8-16 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt."
      );
      return;
    }
    setLoading(true);
    try {
      const res = await resetPassword({
        email: email || "",
        password,
        password_confirmation: confirmPassword,
      });
      setLoading(false);
      if (res.success) {
        Alert.alert("Thành công", "Đổi mật khẩu thành công.");
        router.push("/Login");
      } else {
        Alert.alert("Lỗi", res.message || "Không thể đổi mật khẩu.");
      }
    } catch (e) {
      setLoading(false);
      Alert.alert("Lỗi", "Có lỗi xảy ra. Vui lòng thử lại.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Header title="Đổi mật khẩu" showBack />
      <KeyboardAvoidingView
        style={styles.formSection}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={50}
      >
        {/* Password input with toggle */}
        <View style={styles.passwordContainer}>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Mật khẩu mới"
            placeholderTextColor={Colors.placeholder}
            secureTextEntry={!passwordVisible}
            style={styles.textInput}
          />
          <TouchableOpacity
            onPress={() => setPasswordVisible(!passwordVisible)}
            style={styles.eyeIcon}
          >
            <FontAwesome5
              name={passwordVisible ? "eye-slash" : "eye"}
              size={20}
              color={Colors.textPrimary}
            />
          </TouchableOpacity>
        </View>
        {/* Confirm password input with toggle */}
        <View style={styles.confirmContainer}>
          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Xác nhận mật khẩu"
            placeholderTextColor={Colors.placeholder}
            secureTextEntry={!confirmPasswordVisible}
            style={styles.textInput}
          />
          <TouchableOpacity
            onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
            style={styles.eyeIcon}
          >
            <FontAwesome5
              name={confirmPasswordVisible ? "eye-slash" : "eye"}
              size={20}
              color={Colors.textPrimary}
            />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          onPress={handleReset}
          disabled={!isValidForm() || loading}
          style={[
            styles.button,
            (!isValidForm() || loading) && styles.buttonDisabled,
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Xác nhận</Text>
          )}
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  formSection: { flex: 1, paddingHorizontal: 20, justifyContent: "center" },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 20,
    textAlign: "center",
  },
  inputContainer: {
    backgroundColor: Colors.inputBackground,
    borderRadius: 8,
    height: 50,
    paddingHorizontal: 16,
    marginBottom: 15,
    justifyContent: "center",
  },
  textInput: { color: Colors.textPrimary, fontSize: 16 },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 15,
    borderRadius: 15,
    alignItems: "center",
    marginTop: 10,
  },
  buttonDisabled: { backgroundColor: Colors.inactive },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  passwordContainer: {
    backgroundColor: Colors.inputBackground,
    borderRadius: 8,
    height: 50,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  confirmContainer: {
    backgroundColor: Colors.inputBackground,
    borderRadius: 8,
    height: 50,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  eyeIcon: {
    padding: 10,
  },
});

export default ResetPasswordScreen;
