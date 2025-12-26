/* eslint-disable react-native/no-inline-styles */
import { Colors } from "@/src/constants/Colors";
import { Images } from "@/src/constants/Images";
import React, { useState, useEffect } from "react";
import {
  Text,
  View,
  Image,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Keyboard,
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Modal,
} from "react-native";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { router } from "expo-router";
import {
  api,
  forgotPassword,
  verifyResetPasswordOtp,
} from "@/src/services/APIs/API";
import * as Notifications from "expo-notifications";
import SessionStorage from "react-native-session-storage";
import { OtpInput } from "react-native-otp-entry";

// Định nghĩa interface cho cấu trúc data mới trong response
interface LoginResponseData {
  access_token: string;
  token_type: string;
  expires_in: number;
}

// Định nghĩa interface cho toàn bộ response
interface LoginApiResponse {
  success: boolean;
  message: string | null;
  data: LoginResponseData;
  errors?: {
    email?: string[];
    password?: string[];
    [key: string]: string[] | undefined;
  };
}

const LoginScreen = () => {
  const [keyboardIsShown, setKeyboardIsShown] = useState(false);
  useEffect(() => {
    const showSubscription = Keyboard.addListener("keyboardDidShow", () => {
      setKeyboardIsShown(true);
    });
    const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardIsShown(false);
    });
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  // State to store email/password
  const [email, setEmail] = useState("Ptai2603030@gmail.com");
  const [password, setPassword] = useState("Trung123@");
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const handleLogin = async () => {
    console.log("Login button pressed");
    // const token = (await Notifications.getDevicePushTokenAsync()).data;
    const token = "dummy_token_for_testing";
    console.log(token, "token");

    if (!email || !password) {
      console.log("Email or password is empty");
      Alert.alert("Lỗi", "Vui lòng nhập email và mật khẩu.");
      return;
    }

    console.log("Starting login with email:", email);
    setLoading(true);
    try {
      const userData = {
        email,
        password,
        fcm_token: token,
      };
      console.log("Sending login request...");
      const response = await api<LoginApiResponse>("login", userData, "post");
      console.log("Login response:", response);

      if (response && response.success && response.data?.access_token) {
        const token = response.data.access_token;
        try {
          SessionStorage.setItem("@user_token", token);
          // Save login timestamp for 30-day expiration
          SessionStorage.setItem(
            "@user_token_timestamp",
            Date.now().toString()
          );
          console.log("Access Token đã được lưu vào AsyncStorage");
        } catch (e) {
          console.error("Lỗi khi lưu token vào AsyncStorage:", e);
        }
        router.push("/(drawer)/(tabs)");
      } else {
        // Xử lý lỗi trả về từ API
        if (
          response?.message === "Unauthorized" ||
          response?.message === "Invalid credentials"
        ) {
          Alert.alert("Đăng nhập thất bại", "Email hoặc mật khẩu không đúng.");
        } else if (
          response?.message === "Validation error" &&
          response?.errors
        ) {
          let msg = "";
          if (response.errors?.email)
            msg += response.errors.email.join("\n") + "\n";
          if (response.errors?.password)
            msg += response.errors.password.join("\n") + "\n";
          Alert.alert("Đăng nhập thất bại", "Thông tin không hợp lệ.");
        } else {
          Alert.alert(
            "Đăng nhập thất bại",
            "Không nhận được phản hồi từ máy chủ."
          );
        }
      }
    } catch (error: any) {
      console.error("Login error:", error);
      if (error?.response) {
        console.error("Error response:", error.response.status, error.response.data);
        if (error.response.status === 401) {
          Alert.alert("Đăng nhập thất bại", "Email hoặc mật khẩu không đúng.");
        } else if (error.response.status === 422) {
          const errors = error.response.data?.errors;
          let msg = "";
          if (errors?.email) msg += errors.email.join("\n") + "\n";
          if (errors?.password) msg += errors.password.join("\n") + "\n";
          Alert.alert(
            "Đăng nhập thất bại",
            "Tài khoản hoặc mật khẩu không hợp lệ."
          );
        } else {
          Alert.alert(
            "Đăng nhập thất bại",
            "Tài khoản hoặc mật khẩu không hợp lệ."
          );
        }
      } else {
        Alert.alert(
          "Đăng nhập thất bại",
          "Tài khoản hoặc mật khẩu không hợp lệ."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert("Lỗi", "Vui lòng nhập email của bạn.");
      return;
    }
    setResendLoading(true);
    try {
      const res = await forgotPassword(email);
      setResendLoading(false);
      if (res.success) {
        setShowOtpModal(true);
        setResendCooldown(60);
        // Alert.alert("OTP đã gửi", "Vui lòng kiểm tra email của bạn.");
      } else {
        Alert.alert("Lỗi", res.message || "Không thể gửi OTP.");
      }
    } catch (e) {
      setResendLoading(false);
      Alert.alert("Lỗi", "Không thể gửi OTP.");
    }
  };

  const handleVerifyResetOtp = async () => {
    setOtpLoading(true);
    setOtpError("");
    try {
      const res = await verifyResetPasswordOtp({ email, otp });
      setOtpLoading(false);
      if (res.success) {
        setShowOtpModal(false);
        router.push({ pathname: "/ResetPassword", params: { email } });
      } else {
        setOtpError("OTP không chính xác, vui lòng thử lại.");
      }
    } catch (e) {
      setOtpLoading(false);
      setOtpError("OTP không chính xác, vui lòng thử lại.");
    }
  };

  const handleResendOtp = async () => {
    setResendLoading(true);
    try {
      await forgotPassword(email);
      setResendLoading(false);
      setResendCooldown(60);
      Alert.alert("OTP đã gửi lại", "Vui lòng kiểm tra email của bạn.");
    } catch (e) {
      setResendLoading(false);
      Alert.alert("Lỗi", "Không thể gửi lại OTP.");
    }
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
      }, 1000);
    }
    return () => timer && clearInterval(timer);
  }, [resendCooldown]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.headerSection}>
        <TouchableOpacity onPress={() => router.back()}>
          <FontAwesome5
            name="angle-left"
            size={30}
            color={Colors.textPrimary}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.titleSection}>
        <Text style={styles.titleText}>Đăng nhập</Text>
      </View>
      <KeyboardAvoidingView
        style={styles.formSection}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={50}
      >
        {/* email input */}
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Tài khoản:</Text>
          <View style={styles.boxInput}>
            <TextInput
              onChangeText={setEmail}
              value={email}
              style={styles.boxTextInput}
              placeholder="Nhập email của bạn"
              placeholderTextColor={Colors.placeholder}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </View>
        {/* password input */}
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Mật khẩu:</Text>
          <View style={[styles.passwordInputWrapper, styles.boxInput]}>
            <TextInput
              onChangeText={setPassword}
              value={password}
              style={styles.boxTextInput}
              secureTextEntry={!passwordVisible}
              placeholder="Nhập mật khẩu của bạn"
              placeholderTextColor={Colors.placeholder}
            />
            <TouchableOpacity
              onPress={() => setPasswordVisible(!passwordVisible)}
              style={styles.eyeIcon}
            >
              <FontAwesome5
                name={passwordVisible ? "eye-slash" : "eye"}
                size={20}
                color="black"
              />
            </TouchableOpacity>
          </View>
        </View>
        {/* forgot password */}
        <TouchableOpacity
          style={styles.forgotPasswordButton}
          onPress={handleForgotPassword}
          disabled={resendLoading}
        >
          <Text style={styles.forgotPasswordText}>Quên mật khẩu?</Text>
        </TouchableOpacity>
        {/* login button */}
        <TouchableOpacity
          disabled={loading}
          onPress={handleLogin}
          style={[styles.loginButton, loading && styles.buttonDisabled]}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.loginButtonText}>Đăng nhập</Text>
          )}
        </TouchableOpacity>
        {/* divider and social login */}
        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>Hoặc đăng nhập với</Text>
          <View style={styles.dividerLine} />
        </View>
        <View style={styles.socialLoginContainer}>
          <TouchableOpacity
            style={styles.socialButton}
            onPress={() =>
              Alert.alert("Thông báo", "Tính năng đang được phát triển.")
            }
          >
            <Image source={Images.google} style={styles.socialIcon} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
      <View style={styles.bottomSection}>
        <Text style={styles.bottomText}>Chưa có tài khoản?</Text>
        <TouchableOpacity onPress={() => router.push("/Register")}>
          <Text style={styles.bottomLink}> Đăng ký ngay</Text>
        </TouchableOpacity>
      </View>
      {showOtpModal && (
        <Modal>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Nhập mã OTP</Text>
              <Text style={styles.otpNote}>
                Mã OTP đã được gửi tới email của bạn
              </Text>
              <OtpInput
                numberOfDigits={6}
                focusColor={Colors.primary}
                autoFocus={false}
                hideStick={false}
                placeholder="******"
                blurOnFilled={true}
                type="numeric"
                secureTextEntry={false}
                onTextChange={setOtp}
              />
              {otpError ? (
                <Text style={styles.errorText}>{otpError}</Text>
              ) : null}
              <TouchableOpacity
                onPress={handleVerifyResetOtp}
                disabled={otp.length < 6 || otpLoading}
                style={[
                  styles.otpButton,
                  (otp.length < 6 || otpLoading) && styles.buttonDisabled,
                ]}
              >
                {otpLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.otpButtonText}>Xác thực</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleResendOtp}
                disabled={resendLoading || resendCooldown > 0}
                style={[
                  styles.otpButton,
                  (resendLoading || resendCooldown > 0) &&
                    styles.buttonDisabled,
                ]}
              >
                {resendLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : resendCooldown > 0 ? (
                  <Text style={styles.otpButtonText}>
                    Gửi lại ({resendCooldown}s)
                  </Text>
                ) : (
                  <Text style={styles.otpButtonText}>Gửi lại OTP</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowOtpModal(false)}>
                <Text style={styles.cancelText}>Hủy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerSection: { flex: 0.1, justifyContent: "center", paddingLeft: 20 },
  titleSection: { flex: 0.2, justifyContent: "center", paddingHorizontal: 20 },
  titleText: { fontSize: 30, fontWeight: "700", color: Colors.textPrimary },
  formSection: { flex: 0.6, paddingHorizontal: 20 },
  bottomSection: {
    flex: 0.1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  bottomText: { fontSize: 15, fontWeight: "500", color: Colors.textPrimary },
  bottomLink: { fontSize: 15, fontWeight: "500", color: Colors.link },
  inputContainer: { marginBottom: 15 },
  inputLabel: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: "500",
    marginBottom: 8,
  },
  boxInput: {
    backgroundColor: Colors.inputBackground,
    borderRadius: 8,
    height: 50,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  boxTextInput: { flex: 1, color: Colors.textPrimary, fontSize: 16 },
  passwordInputWrapper: { justifyContent: "space-between" },
  eyeIcon: {
    padding: 10,
  },
  forgotPasswordButton: {
    alignSelf: "flex-end",
    marginBottom: 20,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: Colors.primary,
    fontStyle: "italic",
  },
  loginButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 20,
    borderRadius: 15,
    alignItems: "center",
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: "#cccccc",
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginVertical: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    marginHorizontal: 10,
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  socialLoginContainer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  socialButton: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 10,
    marginHorizontal: 10,
  },
  socialIcon: {
    width: 24,
    height: 24,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
  },
  modalTitle: { fontWeight: "bold", fontSize: 16, marginBottom: 10 },
  otpNote: { fontSize: 14, color: Colors.textPrimary, marginBottom: 10 },
  errorText: { color: "red", marginBottom: 5 },
  otpButton: {
    backgroundColor: Colors.primary,
    padding: 10,
    borderRadius: 8,
    marginTop: 20,
    marginBottom: 10,
    width: 120,
    alignItems: "center",
  },
  otpButtonText: { color: "#fff", fontWeight: "bold" },
  cancelText: { color: "blue", textDecorationLine: "underline" },
});

export default LoginScreen;
