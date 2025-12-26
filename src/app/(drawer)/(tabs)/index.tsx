import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Colors } from "@/src/constants/Colors";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { router, useNavigation } from "expo-router";
import { DrawerActions } from "@react-navigation/native";
import SearchBar from "@/src/components/SearchBar";
import SearchResultsModal from "@/src/components/SearchResultsModal";
import LiveMatch from "@/src/components/LiveMatch";
import MatchResult from "@/src/components/MatchResult";
import CompetitionList from "@/src/components/CompetitionList";
import { getCompetitions, searchAll } from "@/src/services/APIs/API";
import { Competition } from "@/src/interfaces/Competitions";
import NewsList from "@/src/components/NewsList";
import PullToRefreshWrapper from "@/src/components/PullToRefreshWrapper";
import MainHeader from "@/src/components/MainHeader";
import Chatbot from "@/src/components/Chatbot";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function HomeScreen() {
  const navigation = useNavigation();
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [searchResults, setSearchResults] = useState<any>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch competitions first
      const competitionsResponse = await getCompetitions(1);
      if (competitionsResponse && competitionsResponse.success) {
        setCompetitions(competitionsResponse.data.competitions);
      }

      // Wait for 500ms before allowing next fetch
      await delay(500);
    } catch (err: any) {
      setError(err.message || "Lỗi khi tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };
  const handleSearch = async (keyword: string) => {
    if (!keyword || !keyword.trim()) return;

    setSearchModalVisible(true);
    setSearchLoading(true);
    setSearchResults(null);
    setSearchError(null);

    try {
      const response = await searchAll(keyword.trim());
      console.log("Search response:", response); // Log the response for debugging

      if (response && response.status === "success") {
        // Transform the data to match the expected structure
        const transformedData = {
          teams: response.data.teams || null,
          competitions: response.data.competitions || null,
          news: [
            ...(response.data.teams?.flatMap((item: any) => item.latest_news) ||
              []),
            ...(response.data.competitions?.flatMap(
              (item: any) => item.latest_news
            ) || []),
          ],
        };
        setSearchResults(transformedData);
      } else {
        setSearchError("Không thể tìm kiếm. Vui lòng thử lại sau.");
      }
    } catch (err: any) {
      console.error("Search error:", err);
      setSearchError(err.message || "Có lỗi xảy ra khi tìm kiếm.");
    } finally {
      setSearchLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <View style={styles.root}>
      <MainHeader title="Trang chủ" />
      <PullToRefreshWrapper
        refreshing={refreshing}
        onRefresh={onRefresh}
        style={styles.scroll}
      >
        {/* Tiêu đề tìm kiếm */}
        <Text style={styles.searchTitle}>Tìm kiếm</Text>
        <View style={styles.searchBarWrapper}>
          <SearchBar
            value={searchValue}
            onChange={setSearchValue}
            onSubmit={(keyword) => {
              if (keyword && keyword.trim()) {
                handleSearch(keyword);
              }
            }}
          />
        </View>
        {/* Section: Giải đấu */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Giải đấu</Text>
          <TouchableOpacity
            onPress={() => router.push("/Leagues")}
            style={styles.seeAllBtn}
          >
            <Text style={styles.seeAllText}>Xem tất cả</Text>
            <FontAwesome5
              name="angle-right"
              size={18}
              color={Colors.primary}
              style={styles.seeAllIcon}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.sectionContainer}>
          <CompetitionList competitions={competitions} />
        </View>
        {/* Section: Trực tiếp */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Trực tiếp</Text>
          <TouchableOpacity
            onPress={() => router.push("/LiveFixturesScreen")}
            style={styles.seeAllBtn}
          >
            <Text style={styles.seeAllText}>Xem tất cả</Text>
            <FontAwesome5
              name="angle-right"
              size={18}
              color={Colors.primary}
              style={styles.seeAllIcon}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.sectionContainer}>
          <LiveMatch />
        </View>
        {/* Section: Kết quả */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Kết quả</Text>
          <TouchableOpacity
            onPress={() => router.push("/Results")}
            style={styles.seeAllBtn}
          >
            <Text style={styles.seeAllText}>Xem tất cả</Text>
            <FontAwesome5
              name="angle-right"
              size={18}
              color={Colors.primary}
              style={styles.seeAllIcon}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.sectionContainer}>
          <MatchResult />
        </View>
        {/* Section: Tin tức */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Tin tức</Text>
          <TouchableOpacity
            onPress={() => router.push("/LatestNews")}
            style={styles.seeAllBtn}
          >
            <Text style={styles.seeAllText}>Xem tất cả</Text>
            <FontAwesome5
              name="angle-right"
              size={18}
              color={Colors.primary}
              style={styles.seeAllIcon}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.sectionContainer}>
          <NewsList />
        </View>
      </PullToRefreshWrapper>

      {/* Add Search Results Modal */}
      <SearchResultsModal
        isVisible={searchModalVisible}
        onClose={() => setSearchModalVisible(false)}
        results={searchResults}
        loading={searchLoading}
        error={searchError}
      />
      <Chatbot />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 0.9,
    backgroundColor: "rgba(0,0,0,0.08)",
  },
  searchTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#222",
    marginTop: 20,
    marginBottom: 10,
    marginLeft: 20,
  },
  searchBarWrapper: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginTop: 0,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#222",
  },
  seeAllBtn: {
    flexDirection: "row",
    alignItems: "center",
  },
  seeAllText: {
    color: Colors.primary,
    fontWeight: "bold",
    fontSize: 14,
  },
  seeAllIcon: {
    marginLeft: 6,
  },
  sectionContainer: {
    marginBottom: 10,
    marginTop: 0,
  },
});
