import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { Colors } from "@/src/constants/Colors";

interface HeaderProps {
  title: string;
  showBack?: boolean;
  onBackPress?: () => void;
}

export const Header = ({ title, showBack = false, onBackPress }: HeaderProps) => {
  const insets = useSafeAreaInsets();

  const topPadding = Math.max(insets.top, Platform.OS === 'ios' ? 20 : 0);

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  return (
    <View style={[styles.header, { paddingTop: topPadding }]}>
      <View style={styles.headerContent}>
        {showBack ? (
          <TouchableOpacity
            onPress={handleBackPress}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <FontAwesome5 name="angle-left" style={styles.headerIconLeft} />
          </TouchableOpacity>
        ) : (
          <View style={styles.placeholderWidth} />
        )}

        <View style={styles.headerTitleWrapper}>
          <Text style={styles.headerTitle} numberOfLines={1} ellipsizeMode="tail">
            {title}
          </Text>
        </View>

        {/* Add a placeholder view for balanced layout */}
        <View style={styles.placeholderWidth} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: Colors.primary,
    width: '100%',
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 56,
    paddingHorizontal: 16,
  },
  backButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerIconLeft: {
    color: Colors.background,
    fontSize: 25,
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
  placeholderWidth: {
    width: 25,
  },
});
