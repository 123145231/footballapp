import React from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Competition } from "@/src/interfaces/Competitions";
import { router } from "expo-router";

interface CompetitionListProps {
  competitions: Competition[];
}

const CompetitionList: React.FC<CompetitionListProps> = ({ competitions }) => {
  const renderItem = ({ item }: { item: Competition }) => (
    <TouchableOpacity
      style={styles.itemContainer}
      onPress={() => router.push(`/CompetitionDetail?id=${item.id}`)}
      activeOpacity={0.7}
    >
      <Image source={{ uri: item.emblem }} style={styles.logo} />
    </TouchableOpacity>
  );

  return (
    <FlatList
      data={competitions}
      renderItem={renderItem}
      keyExtractor={(item) => item.id.toString()}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingVertical: 16,
    paddingHorizontal: 10,
  },
  itemContainer: {
    alignItems: "center",
    marginRight: 18,
    width: 80,
  },
  logo: {
    width: 80,
    height: 100,
    borderRadius: 8,
    marginBottom: 6,
    backgroundColor: "#fff",
    maxWidth: "100%",
    resizeMode: "contain",
  },
});

export default CompetitionList;
