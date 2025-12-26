import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet } from "react-native";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { NotificationProvider } from "@/src/context/NotificationContext";

import { useColorScheme } from "@/src/hooks/useColorScheme";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data as any;
        if (data?.screen && data?.params) {
          router.push({ pathname: data.screen, params: data.params });
        } else if (data?.screen) {
          router.push(data.screen);
        }
      }
    );
    return () => sub.remove();
  }, []);

  if (!loaded) {
    return null;
  }

  return (
    <NotificationProvider>
      <GestureHandlerRootView style={styles.container}>
        <Stack initialRouteName="HomePage">
          <Stack.Screen name="HomePage" options={{ headerShown: false }} />
          <Stack.Screen name="Login" options={{ headerShown: false }} />
          <Stack.Screen name="Register" options={{ headerShown: false }} />
          <Stack.Screen name="Profile" options={{ headerShown: false }} />
          <Stack.Screen name="EditProfile" options={{ headerShown: false }} />
          <Stack.Screen name="Leagues" options={{ headerShown: false }} />
          <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
          <Stack.Screen name="Fixtures" options={{ headerShown: false }} />
          <Stack.Screen
            name="TeamDetailPage"
            options={{ headerShown: false }}
          />
          {/* <Stack.Screen name="LastestNews" options={{ headerShown: false }} /> */}
          <Stack.Screen
            name="CompetitionDetail"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="LiveMatchesScreen"
            options={{ title: "Các trận đang đá" }}
          />
          <Stack.Screen
            name="MatchResultsScreen"
            options={{ title: "Kết quả các trận gần đây" }}
          />
          <Stack.Screen name="Notifications" options={{ headerShown: false }} />
          <Stack.Screen
            name="NotificationSettings"
            options={{ headerShown: false }}
          />
          <Stack.Screen name="+not-found" />
          <Stack.Screen name="LatestNews" options={{ headerShown: false }} />
          <Stack.Screen name="SaveNews" options={{ headerShown: false }} />
          <Stack.Screen name="NewsView" options={{ headerShown: false }} />
          <Stack.Screen
            name="MatchPrediction"
            options={{ headerShown: false }}
          />
          <Stack.Screen name="FixtureDetail" options={{ headerShown: false }} />
          <Stack.Screen name="ResetPassword" options={{ headerShown: false }} />
          <Stack.Screen
            name="ChangePassword"
            options={{ headerShown: false }}
          />
        </Stack>
      </GestureHandlerRootView>
    </NotificationProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
