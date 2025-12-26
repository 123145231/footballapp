import React from "react";
import { View, TextInput, StyleSheet, Dimensions } from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";

interface SearchBarProps {
  value: string;
  onChange: (text: string) => void;
  onSubmit: (text: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ value, onChange, onSubmit }) => {
  return (
    <View style={styles.container}>
      <FontAwesome5 name="search" size={18} color="#888" style={styles.icon} />
      <TextInput
        style={styles.input}
        value={value}
        placeholder="Tìm kiếm trận đấu, giải đấu, tin tức..."
        placeholderTextColor="#999"
        onChangeText={onChange}
        returnKeyType="search"
        onSubmitEditing={() => onSubmit(value)}
        clearButtonMode="while-editing"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 10,
    paddingHorizontal: 16,
    height: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: "#222",
    paddingVertical: 0,
    backgroundColor: "transparent",
  },
});

export default SearchBar;
