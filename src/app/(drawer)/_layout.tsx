import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
  Alert,
} from "react-native";
import React, { useEffect, useState } from "react";
import { Drawer } from "expo-router/drawer";
import { DrawerContentScrollView, DrawerItem } from "@react-navigation/drawer";
import {
  Feather,
  AntDesign,
  MaterialIcons,
  Ionicons,
  MaterialCommunityIcons,
  FontAwesome,
  FontAwesome5,
} from "@expo/vector-icons";
import { router, usePathname } from "expo-router";
import { Colors } from "@/src/constants/Colors";
import { getProfile, handleLogout } from "@/src/services/APIs/API";
import SessionStorage from "react-native-session-storage";
import { useDrawerStatus } from "@react-navigation/drawer";
import { useFocusEffect } from "@react-navigation/native";

const CustomDrawerContent = (props: any) => {
  const pathname = usePathname();
  const drawerStatus = useDrawerStatus();
  const [profile, setProfile] = useState<any>(null);

  useFocusEffect(
    React.useCallback(() => {
      if (drawerStatus === "open") {
        getProfile().then((resp) => {
          if (resp?.success) setProfile(resp.data);
        });
      }
    }, [drawerStatus])
  );

  return (
    <View style={{ flex: 1, backgroundColor: Colors.primary }}>
      <DrawerContentScrollView
        {...props}
        style={{ backgroundColor: Colors.primary }}
        contentContainerStyle={{ paddingBottom: 80 }}
      >
        <TouchableOpacity onPress={() => router.push("/Profile")}>
          <View style={styles.userInfoWrapper}>
            <Image
              source={
                profile?.avatar
                  ? { uri: profile.avatar }
                  : require("@/src/assets/images/default-avatar.png")
              }
              width={80}
              height={80}
              style={styles.userImg}
            />
            <View style={styles.userDetailsWrapper}>
              <Text
                style={styles.userName}
                numberOfLines={2}
                ellipsizeMode="tail"
                textBreakStrategy="balanced"
              >
                {profile?.name || ""}
              </Text>
              <Text
                style={styles.userEmail}
                numberOfLines={2}
                ellipsizeMode="tail"
                textBreakStrategy="balanced"
              >
                {profile?.email || ""}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        <DrawerItem
          icon={({ color, size }) => (
            <FontAwesome5
              name="user-alt"
              size={size}
              color={Colors.background}
            />
          )}
          label={"Tài khoản"}
          labelStyle={[styles.navItemLabel, { color: Colors.background }]}
          onPress={() => {
            router.push("/Profile");
          }}
        />
        <DrawerItem
          icon={({ color, size }) => (
            <FontAwesome5 name="trophy" size={size} color={Colors.background} />
          )}
          label={"Giải đấu"}
          labelStyle={[styles.navItemLabel, { color: Colors.background }]}
          onPress={() => {
            router.push("/Leagues");
          }}
        />
        {/* <DrawerItem
          icon={({ color, size }) => (
            <FontAwesome
              name="soccer-ball-o"
              size={size}
              color={Colors.background}
            />
          )}
          label={"Đội bóng"}
          labelStyle={[styles.navItemLabel, { color: Colors.background }]}
          style={{ backgroundColor: Colors.primary }}
          onPress={() => {
            router.push("/(drawer)/(tabs)");
          }}
        /> */}
        <DrawerItem
          icon={({ color, size }) => (
            <MaterialIcons
              name="live-tv"
              size={size}
              color={Colors.background}
            />
          )}
          label={"Trực tiếp"}
          labelStyle={[styles.navItemLabel, { color: Colors.background }]}
          style={{ backgroundColor: Colors.primary }}
          onPress={() => {
            router.push("/LiveFixturesScreen");
          }}
        />
        {/* <DrawerItem
          icon={({ color, size }) => (
            <MaterialCommunityIcons
              name="soccer-field"
              size={size}
              color={Colors.background}
            />
          )}
          label={"Thống kê"}
          labelStyle={[styles.navItemLabel, { color: Colors.background }]}
          onPress={() => {
            router.push("/(drawer)/(tabs)");
          }}
        /> */}
        <DrawerItem
          icon={({ color, size }) => (
            <FontAwesome5
              name="newspaper"
              size={size}
              color={Colors.background}
            />
          )}
          label={"Tin tức"}
          labelStyle={[styles.navItemLabel, { color: Colors.background }]}
          onPress={() => {
            router.push("/LatestNews");
          }}
        />
        <DrawerItem
          icon={({ color, size }) => (
            <MaterialCommunityIcons
              name="newspaper-check"
              size={size}
              color={Colors.background}
            />
          )}
          label={"Tin tức đã lưu"}
          labelStyle={[styles.navItemLabel, { color: Colors.background }]}
          onPress={() => {
            router.push("/SaveNews");
          }}
        />
        <DrawerItem
          icon={({ color, size }) => (
            <FontAwesome name="gear" size={size} color={Colors.background} />
          )}
          label={"Cài đặt"}
          labelStyle={[styles.navItemLabel, { color: Colors.background }]}
          onPress={() => {
            router.push("/NotificationSettings");
          }}
        />
      </DrawerContentScrollView>
      <TouchableOpacity
        style={styles.logoutWrapper}
        onPress={() => {
          Alert.alert(
            "Đăng xuất",
            "Bạn chắc chắn muốn đăng xuất?",
            [
              {
                text: "Hủy",
                style: "cancel",
              },
              {
                text: "OK",
                onPress: async () => {
                  await handleLogout();
                  const token = SessionStorage.getItem("@user_token");
                  console.log("Token sau khi logout:", token);
                  router.replace("/HomePage");
                },
              },
            ],
            { cancelable: true }
          );
        }}
      >
        <View style={styles.logoutContent}>
          <FontAwesome5 name="sign-out-alt" size={22} color={"red"} />
          <Text style={styles.logoutLabel}>Đăng xuất</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default function Layout() {
  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          width: Dimensions.get("window").width * 0.7,
        },
      }}
    >
      {/* <Drawer.Screen name="favourites" options={{ headerShown: true }} />
      <Drawer.Screen name="settings" options={{ headerShown: true }} /> */}
    </Drawer>
  );
}

const styles = StyleSheet.create({
  navItemLabel: { marginLeft: 10, fontSize: 18 },
  drawerBackground: {
    flex: 1,
    paddingVertical: 20,
  },
  userInfoWrapper: {
    flexDirection: "row",
    paddingHorizontal: 10,
    paddingVertical: 20,
    borderBottomColor: "#ccc",
    borderBottomWidth: 1,
    marginBottom: 10,
    alignItems: "center",
  },
  userImg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    resizeMode: "cover",
    backgroundColor: "#fff",
    overflow: "hidden",
  },
  userDetailsWrapper: {
    marginLeft: 10,
    paddingRight: 10,
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.background,
    flex: 1,
    flexWrap: "wrap",
    flexShrink: 1,
    alignSelf: "stretch",
  },
  userEmail: {
    fontSize: 16,
    color: Colors.background,
    fontWeight: "bold",
    fontStyle: "italic",
    textDecorationLine: "underline",
    flex: 1,
    flexWrap: "wrap",
    flexShrink: 1,
    alignSelf: "stretch",
  },
  logoutWrapper: {
    position: "absolute",
    bottom: 30,
    left: 0,
    right: 0,
    backgroundColor: "transparent",
    alignItems: "center",
  },
  logoutContent: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 30,
    marginHorizontal: 10,
    justifyContent: "center",
  },
  logoutLabel: {
    color: "red",
    fontSize: 18,
    marginLeft: 12,
    fontWeight: "bold",
  },
});
