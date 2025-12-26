import React from "react";
import { TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const SearchLink = () => {
  return (
    <TouchableOpacity onPress={() => alert("Search")}>
      <MaterialCommunityIcons
        name="account-search-outline"
        size={28}
        style={{ marginHorizontal: 27, color: "white" }}
      />
    </TouchableOpacity>
  );
};

export default SearchLink;
