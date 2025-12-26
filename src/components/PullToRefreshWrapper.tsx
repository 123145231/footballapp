import React, { ReactNode } from "react";
import {
  ScrollView,
  RefreshControl,
  StyleSheet,
  ViewStyle,
} from "react-native";

interface PullToRefreshWrapperProps {
  onRefresh: () => void;
  refreshing: boolean;
  children: ReactNode;
  style?: ViewStyle;
}

const PullToRefreshWrapper: React.FC<PullToRefreshWrapperProps> = ({
  onRefresh,
  refreshing,
  children,
  style,
}) => {
  return (
    <ScrollView
      style={[styles.scroll, style]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
});

export default PullToRefreshWrapper;
