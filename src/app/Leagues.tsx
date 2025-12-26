import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { Colors } from "@/src/constants/Colors";
import { Competition } from "@/src/interfaces/Competitions";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { router } from "expo-router";
import { getCompetitions, getCompetitionFavorite, addFavoriteCompetition, deleteFavoriteCompetition } from "@/src/services/APIs/API";
import { Header } from '@/src/components/Header';

const Leagues = () => {
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<"live" | "upcoming">("live");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [favoriteCompetitions, setFavoriteCompetitions] = useState<number[]>([]);

  const fetchCompetitions = useCallback(async (page: number = 1) => {
    if (page === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError(null);

    try {
      const response = await getCompetitions(page);
      if (response && response.success) {
        setCompetitions((prevCompetitions) =>
          page === 1
            ? response.data.competitions
            : [...prevCompetitions, ...response.data.competitions]
        );
        if (response.data.total && response.data.per_page) {
          setTotalPages(Math.ceil(response.data.total / response.data.per_page));
        } else {
          if (response.data.competitions.length === 0) {
            setTotalPages(page);
          }
        }
        setCurrentPage(page);
      } else {
        setError(response.message || "Không thể tải danh sách giải đấu.");
      }
    } catch (err: any) {
      console.error(`Fetch Competitions Error (page ${page}):`, err);
      setError(err.message || "Lỗi khi tải dữ liệu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchCompetitions(1);
  }, [fetchCompetitions]);

  useEffect(() => {
    const loadFavoriteCompetitions = async () => {
      try {
        const response = await getCompetitionFavorite();
        if (response && response.success && response.data && response.data.competitions) {
          setFavoriteCompetitions(response.data.competitions.map((item: any) => item.id));
        } else {
          console.error('Failed to load favorite competitions:', response?.message || 'Unknown error');
        }
      } catch (error: any) {
        console.error('Failed to load favorite competitions:', error?.message || 'Unknown error');
      }
    };

    loadFavoriteCompetitions();
  }, []);

  const handleLoadMore = () => {
    if (!loadingMore && currentPage < totalPages) {
      console.log("Đang tải trang:", currentPage + 1);
      fetchCompetitions(currentPage + 1);
    }
  };

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoading}>
        <ActivityIndicator size="small" color={Colors.primary} />
      </View>
    );
  };

  const renderCompetitionItem = ({ item }: { item: Competition }) => {
    const isFavorite = favoriteCompetitions.includes(item.id);

    const toggleFavorite = async (e: any) => {
      e.stopPropagation();
      try {
        if (isFavorite) {
          const response = await deleteFavoriteCompetition(item.id);
          if (response && response.success) {
            setFavoriteCompetitions(favoriteCompetitions.filter(id => id !== item.id));
          } else {
            console.error('Failed to delete favorite competition:', response?.message || 'Unknown error');
          }
        } else {
          const response = await addFavoriteCompetition(item.id);
          if (response && response.success) {
            setFavoriteCompetitions([...favoriteCompetitions, item.id]);
          } else {
            console.error('Failed to add favorite competition:', response?.message || 'Unknown error');
          }
        }
      } catch (error: any) {
        console.error('Failed to toggle favorite competition:', error?.message || 'Unknown error');
      }
    };

    return (
      <TouchableOpacity
        style={styles.itemContainer}
        onPress={() => router.push(`/CompetitionDetail?id=${item.id}`)}
      >
        <Image source={{ uri: item.emblem }} style={styles.emblem} />
        <Text style={styles.itemName}>{item.name}</Text>
        <View style={styles.itemCountContainer}>
          <Text style={styles.itemCountText}>1</Text>
        </View>
        <TouchableOpacity style={styles.starIcon} onPress={toggleFavorite}>
          <FontAwesome name={isFavorite ? "star" : "star-o"} size={20} color="#ccc" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderContent = () => {
    if (loading && currentPage === 1) {
      return <ActivityIndicator style={styles.fullScreenLoading} size="large" color={Colors.primary} />;
    }

    if (error) {
      return <Text style={styles.errorText}>{error}</Text>;
    }

    const dataToDisplay = competitions;

    return (
      <FlatList
        data={dataToDisplay}
        renderItem={renderCompetitionItem}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        contentContainerStyle={styles.listContent}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
      />
    );
  };

  return (
    <View style={styles.container}>
      <Header title="Giải đấu" showBack />

      {renderContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "white",
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginVertical: 10,
    marginHorizontal: 15,
    borderRadius: 30,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: "center",
    marginHorizontal: 5,
  },
  tabButtonActive: {
    backgroundColor: "white",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  tabText: {
    fontSize: 16,
    color: "#888",
    fontWeight: "500",
  },
  tabTextActive: {
    color: "#333",
    fontWeight: "bold",
  },
  listContent: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
  },
  emblem: {
    width: 30,
    height: 30,
    marginRight: 15,
    resizeMode: "contain",
  },
  itemName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  itemCountContainer: {
    backgroundColor: "#e9ecef",
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 10,
  },
  itemCountText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#6c757d",
  },
  starIcon: {
    padding: 5,
  },
  errorText: {
    textAlign: "center",
    marginTop: 50,
    color: "red",
    fontSize: 16,
    paddingHorizontal: 20,
  },
  fullScreenLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerLoading: {
    paddingVertical: 20,
  },
});

export default Leagues;
