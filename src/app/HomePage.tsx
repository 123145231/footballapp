/* eslint-disable react-native/no-inline-styles */
import React from "react";
import { Text, View, Image, TouchableOpacity } from "react-native";
import { Colors } from "@/src/constants/Colors";
import { router } from "expo-router";

const HomePage = () => {
  return (
    <View
      style={{
        backgroundColor: Colors.primary,
        flex: 1,
      }}
    >
      <View
        style={{
          flex: 0.5,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Image
          source={require("@/src/assets/images/logo_ball.png")}
          style={{
            width: 150,
            height: 150,
            alignSelf: "center",
            marginTop: 50,
            marginBottom: 10,
          }}
        />
        <Text style={{ color: "white", marginTop: 30, fontSize: 30, fontWeight: "bold"}}>Football News</Text>
      </View>
      <View
        style={{
          flex: 0.5,
          justifyContent: "center",
        }}
      >
        <TouchableOpacity
          onPress={() => router.push("/Register")}
          style={{
            backgroundColor: Colors.button,
            borderColor: "black",
            borderWidth: 1,
            height: 60,
            borderRadius: 20,
            marginHorizontal: 20,
            marginVertical: 10,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: "white",
              padding: 10,
              fontSize: 13,
              fontWeight: "bold",
            }}
          >
            Đăng ký
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push("/Login")}
          style={{
            backgroundColor: "white",
            borderColor: "black",
            borderWidth: 1,
            height: 60,
            borderRadius: 20,
            marginHorizontal: 20,
            marginVertical: 10,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: Colors.button,
              padding: 10,
              fontSize: 13,
              fontWeight: "bold",
            }}
          >
            Đăng nhập
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default HomePage;
