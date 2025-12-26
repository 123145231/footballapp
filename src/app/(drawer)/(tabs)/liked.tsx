import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Modal,
  TouchableOpacity,
  Text,
  FlatList,
  ScrollView,
  RefreshControl,
} from "react-native";
import { ThemedText } from "@/src/components/ThemedText";
import Team from "@/src/components/Team";
import CompetitionRect from "@/src/components/CompetitionRect";
import { useNavigation } from "@react-navigation/native";
import { Link } from "expo-router";
import {
  getTeamFavorite,
  getCompetitionFavorite,
} from "@/src/services/APIs/API";
import SearchBar from "@/src/components/SearchBar";
import MainHeader from "@/src/components/MainHeader";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
  },
  section: {
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  seeAllBtn: {
    flexDirection: "row",
    alignItems: "center",
  },
  seeAllText: {
    color: "#007BFF",
    fontWeight: "bold",
    fontSize: 14,
  },
  emptyStateText: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 16,
    color: "#888",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
  },
  closeButton: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
  },
  columnWrapper: {
    justifyContent: "flex-start",
    marginBottom: 16,
  },
  itemContainer: {
    marginRight: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },
  searchTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginHorizontal: 10,
    marginTop: 12,
    color: "#333",
  },
  searchWrapper: {
    paddingHorizontal: 10,
    marginVertical: 8,
  },
});

const LikedPage: React.FC = () => {
  const [searchText, setSearchText] = useState("");
  const [likedTeams, setLikedTeams] = useState<number[]>([]);
  const [likedCompetitions, setLikedCompetitions] = useState<number[]>([]);
  const [filteredTeams, setFilteredTeams] = useState<number[]>([]);
  const [filteredCompetitions, setFilteredCompetitions] = useState<number[]>(
    []
  );
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [modalData, setModalData] = useState<{ title: string; data: any[] }>({
    title: "",
    data: [],
  });
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const fetchFavorites = async () => {
    setRefreshing(true);
    try {
      const teamResponse = await getTeamFavorite();
      if (teamResponse?.success) {
        const teamIds = teamResponse.data.teams.map((t: any) => t.id);
        setLikedTeams(teamIds);
        setFilteredTeams(teamIds);
      }
      const competitionResponse = await getCompetitionFavorite();
      if (competitionResponse?.success) {
        const compIds = competitionResponse.data.competitions.map(
          (c: any) => c.id
        );
        setLikedCompetitions(compIds);
        setFilteredCompetitions(compIds);
      }
    } catch (e) {
      console.error("Error fetching favorites:", e);
    }
    setRefreshing(false);
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  useEffect(() => {
    const lowercasedSearchText = searchText.toLowerCase();
    setFilteredTeams(
      likedTeams.filter((teamId) =>
        teamId.toString().toLowerCase().includes(lowercasedSearchText)
      )
    );
    setFilteredCompetitions(
      likedCompetitions.filter((competitionId) =>
        competitionId.toString().toLowerCase().includes(lowercasedSearchText)
      )
    );
  }, [searchText, likedTeams, likedCompetitions]);

  const openScreen = (screenName: string) => {
    navigation.navigate(screenName as never);
  };

  const openModal = (title: string, data: any[]) => {
    setModalData({ title, data });
    setModalVisible(true);
  };

  function renderHorizontalList(
    title: string,
    data: number[],
    renderItem: (item: any) => React.JSX.Element
  ): React.ReactNode {
    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText type="title" style={styles.sectionTitle}>
            {title}
          </ThemedText>
          <TouchableOpacity
            style={styles.seeAllBtn}
            onPress={() => openModal(title, data)}
          >
            <Text style={styles.seeAllText}>Xem tất cả</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={data}
          horizontal
          keyExtractor={(item) => item.toString()}
          renderItem={({ item }) => renderItem(item)}
          showsHorizontalScrollIndicator={false}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <MainHeader title="Yêu thích" />
      <Text style={styles.searchTitle}>Tìm kiếm</Text>
      <View style={styles.searchWrapper}>
        <SearchBar
          value={searchText}
          onChange={setSearchText}
          onSubmit={() => {}}
        />
      </View>
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={fetchFavorites}
            tintColor="#007BFF"
          />
        }
      >
        {filteredTeams.length > 0 ? (
          renderHorizontalList("Đội yêu thích", filteredTeams, (item) => (
            <Link
              key={item.toString()}
              href={{
                pathname: "/team/[teamId]",
                params: { teamId: item.toString() },
              }}
              asChild
            >
              <TouchableOpacity
                style={{ marginHorizontal: 5, width: 100, height: 100 }}
              >
                <Team id={item} />
              </TouchableOpacity>
            </Link>
          ))
        ) : (
          <Text style={styles.emptyStateText}>Không có đội yêu thích nào.</Text>
        )}
        {filteredCompetitions.length > 0 ? (
          renderHorizontalList(
            "Giải đấu yêu thích",
            filteredCompetitions,
            (item) => (
              <Link
                key={item.toString()}
                href={{
                  pathname: "/CompetitionDetail",
                  params: { id: item.toString() },
                }}
                asChild
              >
                <TouchableOpacity
                  style={{ marginHorizontal: 5, width: 100, height: 100 }}
                >
                  <CompetitionRect id={item} />
                </TouchableOpacity>
              </Link>
            )
          )
        ) : (
          <Text style={styles.emptyStateText}>
            Không có giải đấu yêu thích nào.
          </Text>
        )}
      </ScrollView>
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText type="title" style={styles.modalTitle}>
                {modalData.title}
              </ThemedText>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={modalData.data}
              keyExtractor={(item) => item.toString()}
              renderItem={({ item }) => {
                if (modalData.title === "Đội yêu thích") {
                  return (
                    <Link
                      key={item.toString()}
                      href={{
                        pathname: "/TeamDetailPage",
                        params: { teamId: item.toString() },
                      }}
                      asChild
                    >
                      <TouchableOpacity onPress={() => setModalVisible(false)}>
                        <Team id={item} />
                      </TouchableOpacity>
                    </Link>
                  );
                }
                if (modalData.title === "Giải đấu yêu thích") {
                  return (
                    <Link
                      key={item.toString()}
                      href={{
                        pathname: "/CompetitionDetail",
                        params: { id: item.toString() },
                      }}
                      asChild
                    >
                      <TouchableOpacity
                        onPress={() => {
                          setModalVisible(false);
                        }}
                      >
                        <CompetitionRect id={item} />
                      </TouchableOpacity>
                    </Link>
                  );
                }
                return null;
              }}
              numColumns={5}
              columnWrapperStyle={styles.columnWrapper}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default LikedPage;
