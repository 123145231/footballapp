import React, { useEffect, useState } from "react";
import {
  Text,
  View,
  Image,
  TouchableOpacity,
  TextInput,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Modal,
} from "react-native";
import { OtpInput } from "react-native-otp-entry";
import {
  isValidEmail,
  isValidPassword,
} from "@/src/services/Validations/Validations";
import { Images } from "@/src/constants/Images";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { Colors } from "@/src/constants/Colors";
import { router } from "expo-router";
import { api, verifyOtp } from "@/src/services/APIs/API";

const RegisterScreen = () => {
  const [keyboardIsShown, setKeyboardIsShown] = useState(false);
  useEffect(() => {
    Keyboard.addListener("keyboardDidShow", () => {
      setKeyboardIsShown(true);
    });
    Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardIsShown(false);
    });
  });

  const [errorEmail, setErrorEmail] = useState("");
  const [errorPassword, setErrorPassword] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [showOtpModal, setShowOtpModal] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [retypePasswordVisible, setRetypePasswordVisible] = useState(false);
  const [retypePassword, setRetypePassword] = useState("");

  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const isValidationLogin = () =>
    email.length > 0 &&
    password.length > 0 &&
    isValidEmail(email) === true &&
    isValidPassword(password) === true;

  const handleRegister = async () => {
    if (password !== retypePassword) {
      Alert.alert("Lỗi", "Mật khẩu và mật khẩu nhập lại không khớp.");
      return;
    }

    setLoading(true);
    try {
      const userData = {
        name,
        email,
        password,
      };

      const response = await api("register", userData);
      setLoading(false);

      if (response && response.success) {
        setRegisteredEmail(email);
        setShowOtpModal(true);
      } else {
        Alert.alert("Lỗi đăng ký", response.message || "Đã có lỗi xảy ra");
      }
    } catch (error) {
      setLoading(false);
      Alert.alert(
        "Tài khoản đã tồn tại",
        "Email này đã tồn tại. Vui lòng thử lại với tài khoản khác."
      );
    }
  };

  const handleVerifyOtp = async () => {
    setOtpLoading(true);
    setOtpError("");
    try {
      const res = await verifyOtp({ email: registeredEmail, otp });
      setOtpLoading(false);
      if (res.success) {
        Alert.alert("Xác thực thành công", "Bạn đã đăng ký thành công.");
        router.push("/Login");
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
      await api("resend-otp", { email: registeredEmail });
      setResendLoading(false);
      setResendCooldown(60);
      Alert.alert("Đã gửi lại OTP", "Vui lòng kiểm tra email của bạn.");
    } catch (e) {
      setResendLoading(false);
      Alert.alert("Lỗi", "Không thể gửi lại OTP. Vui lòng thử lại.");
    }
  };

  useEffect(() => {
    if (showOtpModal) {
      setResendCooldown(60);
    }
  }, [showOtpModal]);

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
        <Text style={styles.titleText}>Đăng ký</Text>
      </View>
      <KeyboardAvoidingView
        style={styles.formSection}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={50}
      >
        <View style={styles.inputContainer}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Tên người dùng"
            placeholderTextColor={Colors.placeholder}
            style={{
              flex: 1,
              color: Colors.textPrimary,
              textAlign: "left",
            }}
          />
        </View>
        <View style={styles.inputContainer}>
          <TextInput
            value={email}
            onChangeText={(text) => {
              const val = text ?? "";
              setEmail(val);
              setErrorEmail(
                isValidEmail(val) ? "" : "Email không đúng định dạng."
              );
            }}
            placeholder="Email"
            placeholderTextColor={Colors.placeholder}
            keyboardType="email-address"
            style={{
              flex: 1,
              color: Colors.textPrimary,
              textAlign: "left",
            }}
          />
          {errorEmail ? (
            <Text
              style={{
                color: Colors.error,
                fontSize: 12,
                marginTop: 5,
              }}
            >
              {errorEmail}
            </Text>
          ) : null}
        </View>
        <View style={styles.passwordContainer}>
          <TextInput
            value={password}
            onChangeText={(text) => {
              setErrorPassword(
                isValidPassword(text)
                  ? ""
                  : "Mật khẩu phải chứa ít nhất 8-16 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt."
              );
              setPassword(text);
            }}
            placeholder="Mật khẩu >= 8 ký tự, ít nhất 1 ký tự đặc biệt"
            placeholderTextColor={Colors.placeholder}
            secureTextEntry={!passwordVisible}
            style={{
              flex: 1,
              color: Colors.textPrimary,
              textAlign: "left",
            }}
          />
          <TouchableOpacity
            onPress={() => setPasswordVisible(!passwordVisible)}
          >
            <FontAwesome5
              name={passwordVisible ? "eye-slash" : "eye"}
              size={20}
              color={Colors.textPrimary}
            />
          </TouchableOpacity>
        </View>
        {errorPassword ? (
          <Text
            style={{
              color: Colors.error,
              fontSize: 12,
              marginTop: -10,
              marginBottom: 10,
            }}
          >
            {errorPassword}
          </Text>
        ) : null}
        <View style={styles.confirmContainer}>
          <TextInput
            value={retypePassword}
            onChangeText={setRetypePassword}
            placeholder="Xác nhận mật khẩu"
            placeholderTextColor={Colors.placeholder}
            secureTextEntry={!retypePasswordVisible}
            style={{
              flex: 1,
              color: Colors.textPrimary,
              textAlign: "left",
            }}
          />
          <TouchableOpacity
            onPress={() => setRetypePasswordVisible(!retypePasswordVisible)}
          >
            <FontAwesome5
              name={retypePasswordVisible ? "eye-slash" : "eye"}
              size={20}
              color={Colors.textPrimary}
            />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          onPress={handleRegister}
          disabled={!isValidationLogin() || loading}
          style={[
            styles.registerButton,
            !(isValidationLogin() && !loading) && styles.registerButtonDisabled,
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text
              style={{
                color: "#fff",
                fontSize: 15,
                fontWeight: "700",
              }}
            >
              Đăng ký
            </Text>
          )}
        </TouchableOpacity>
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>Hoặc đăng ký với</Text>
          <View style={styles.dividerLine} />
        </View>
        <View style={styles.socialRow}>
          <TouchableOpacity
            style={styles.socialButton}
            onPress={() =>
              Alert.alert("Thông báo", "Tính năng đang được phát triển.")
            }
          >
            <Image source={Images.google} style={{ width: 24, height: 24 }} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
      <View style={styles.bottomSection}>
        <Text style={styles.bottomText}>Đã có tài khoản?</Text>
        <TouchableOpacity onPress={() => router.push("/Login")}>
          <Text style={styles.bottomLink}> Đăng nhập ngay</Text>
        </TouchableOpacity>
      </View>
      {showOtpModal && (
        <Modal visible transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Nhập mã OTP</Text>
              <Text style={styles.otpNote}>
                Mã OTP đã được gửi tới gmail của bạn
              </Text>
              <OtpInput
                numberOfDigits={6}
                focusColor="green"
                autoFocus={false}
                hideStick={false}
                placeholder="******"
                blurOnFilled={true}
                disabled={false}
                type="numeric"
                secureTextEntry={false}
                focusStickBlinkingDuration={500}
                textInputProps={{
                  accessibilityLabel: "One-Time Password",
                }}
                textProps={{
                  accessibilityRole: "text",
                  accessibilityLabel: "OTP digit",
                  allowFontScaling: false,
                }}
                onTextChange={setOtp}
              />
              {otpError ? (
                <Text style={styles.errorText}>{otpError}</Text>
              ) : null}
              <TouchableOpacity
                onPress={handleVerifyOtp}
                disabled={otp.length < 6 || otpLoading}
                style={[
                  styles.otpButton,
                  (otp.length < 6 || otpLoading) &&
                    styles.registerButtonDisabled,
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
                    styles.registerButtonDisabled,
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
  inputContainer: {
    backgroundColor: Colors.inputBackground,
    borderRadius: 8,
    height: 50,
    paddingHorizontal: 16,
    marginBottom: 15,
  },
  passwordContainer: {
    backgroundColor: Colors.inputBackground,
    borderRadius: 8,
    height: 50,
    paddingHorizontal: 16,
    justifyContent: "center",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  confirmContainer: {
    backgroundColor: Colors.inputBackground,
    borderRadius: 8,
    height: 50,
    paddingHorizontal: 16,
    justifyContent: "center",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  registerButton: {
    backgroundColor: Colors.primary,
    borderRadius: 15,
    paddingVertical: 20,
    alignItems: "center",
    marginBottom: 20,
  },
  registerButtonDisabled: { backgroundColor: Colors.inactive },
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 10 },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: {
    marginHorizontal: 10,
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  socialRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
  },
  socialButton: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 10,
    marginHorizontal: 10,
  },
  bottomSection: {
    flex: 0.1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  bottomText: { fontSize: 15, fontWeight: "500", color: Colors.textPrimary },
  bottomLink: { fontSize: 15, fontWeight: "500", color: Colors.link },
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
  modalTitle: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 10,
  },
  otpNote: {
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  errorText: {
    color: "red",
    marginBottom: 5,
  },
  otpButton: {
    padding: 10,
    borderRadius: 8,
    marginTop: 20,
    marginBottom: 10,
    width: 120,
    alignItems: "center",
    backgroundColor: Colors.primary,
  },
  otpButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  cancelText: {
    color: "blue",
    textDecorationLine: "underline",
  },
});

export default RegisterScreen;
