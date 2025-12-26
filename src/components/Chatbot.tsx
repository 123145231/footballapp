import React, { useState } from "react";
import {
  TouchableOpacity,
  Image,
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Colors } from "@/src/constants/Colors";
import { queryChatbot, ChatbotQueryResponse } from "@/src/services/APIs/API";

const Chatbot: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ sender: "user" | "bot"; text: string }>
  >([{ sender: "bot", text: "Xin chào! Tôi có thể giúp gì cho bạn?" }]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || loading) return;
    setMessages((prev) => [...prev, { sender: "user", text }]);
    setInputText("");
    setLoading(true);
    try {
      const res: ChatbotQueryResponse = await queryChatbot(text);
      setMessages((prev) => [...prev, { sender: "bot", text: res.response }]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Đã có lỗi. Vui lòng thử lại." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <View style={styles.buttonContainer}>
        <TouchableOpacity onPress={() => setVisible(true)}>
          <Image
            source={require("@/src/assets/images/Chatbot.png")}
            style={styles.icon}
          />
        </TouchableOpacity>
      </View>

      <Modal visible={visible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.chatWindow}>
            <View style={styles.header}>
              <Text style={styles.headerText}>Chatbot</Text>
              <TouchableOpacity onPress={() => setVisible(false)}>
                <Text style={styles.closeText}>×</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.messageContainer}>
              <ScrollView contentContainerStyle={styles.messagesList}>
                {messages.map((msg, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.bubble,
                      msg.sender === "user"
                        ? styles.userBubble
                        : styles.botBubble,
                    ]}
                  >
                    <Text
                      style={
                        msg.sender === "user" ? styles.userText : styles.botText
                      }
                    >
                      {msg.text}
                    </Text>
                  </View>
                ))}
                {loading && <ActivityIndicator style={{ margin: 8 }} />}
              </ScrollView>
            </View>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="Nhập tin nhắn..."
                placeholderTextColor="#999"
                value={inputText}
                onChangeText={setInputText}
              />
              <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
                <Text style={styles.sendText}>Gửi</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default Chatbot;

const styles = StyleSheet.create({
  buttonContainer: {
    position: "absolute",
    zIndex: 999,
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: "hidden",
    right: 20,
    bottom: 80, // adjust to sit above bottom tab bar
  },
  icon: {
    width: "100%",
    height: "100%",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  chatWindow: {
    width: "80%",
    height: "60%",
    backgroundColor: Colors.background,
    borderRadius: 12,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    backgroundColor: Colors.primary,
  },
  headerText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  closeText: {
    color: "#fff",
    fontSize: 24,
    lineHeight: 24,
  },
  messageContainer: {
    flex: 1,
    padding: 12,
  },
  messagesList: {
    paddingVertical: 8,
  },
  bubble: {
    marginVertical: 4,
    padding: 8,
    borderRadius: 12,
    maxWidth: "80%",
  },
  userBubble: {
    backgroundColor: Colors.primary,
    alignSelf: "flex-end",
  },
  botBubble: {
    backgroundColor: "#eee",
    alignSelf: "flex-start",
  },
  userText: {
    color: "#fff",
  },
  botText: {
    color: "#333",
  },
  inputWrapper: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderColor: "#ddd",
    padding: 8,
    alignItems: "center",
  },
  input: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 20,
    paddingHorizontal: 12,
    marginRight: 8,
    color: "#333",
  },
  sendButton: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  sendText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
