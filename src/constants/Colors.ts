/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const tintColorLight = "#0a7ea4";
const tintColorDark = "#fff";

export const Colors = {
  primary: "#4D8AB9",
  background: "#FFFFFF",
  button: "#4137F0",
  placeholder: "rgba(0,0,0,0.6)",
  inputBackground: "#F7F8F9",
  textPrimary: "#11181C",
  textSecondary: "#6A707C",
  border: "#E8ECF4",
  error: "#FF3B30",
  link: "#4D8AB9",
  inactive: "rgba(0,0,0,0.5)",
  light: {
    text: "#11181C",
    background: "#fff",
    tint: tintColorLight,
    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: "#ECEDEE",
    background: "#151718",
    tint: tintColorDark,
    icon: "#9BA1A6",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: tintColorDark,
  },
};
