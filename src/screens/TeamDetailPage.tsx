import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ViewStyle,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  getTeamDetails,
  getFixturesByCompetition,
  getStandings,
  getTeamMatchesInCompetition,
} from "@/src/services/APIs/API";
import MatchResultCard from "@/src/components/MatchResultCard";
import { Header } from "@/src/components/Header";

interface Player {
  id: number;
  name: string;
  first_name: string | null;
  last_name: string | null;
  date_of_birth: string;
  nationality: string;
  position: string | null;
  shirt_number: number | null;
  role: string;
  last_updated: string;
  created_at: string;
  updated_at: string;
  pivot: {
    team_id: number;
    person_id: number;
    created_at: string | null;
    updated_at: string | null;
  };
}

interface TeamInterface {
  id: number;
  area_id: number;
  name: string;
  short_name: string;
  tla: string;
  crest: string;
  address: string | null;
  website: string;
  founded: number;
  club_colors: string | null;
  venue: string;
  last_updated: string;
  created_at: string;
  updated_at: string;
}

interface TeamDetailResponse {
  success: boolean;
  message: string | null;
  data: {
    team: TeamInterface;
    players: Player[];
    competitions: any[];
  };
}

interface Fixture {
  id: number;
  competition: { name: string };
  utcDate: string;
  status: string;
  homeTeam: { id: number; name: string; crest: string | null };
  awayTeam: { id: number; name: string; crest: string | null };
  score: { fullTime: { home: number | null; away: number | null } };
}

interface Standing {
  id: number;
  competition_id: number;
  season_id: number;
  matchday: number;
  stage: string;
  type: string;
  group: string | null;
  team_id: number;
  position: number;
  played_games: number;
  form: string | null;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  created_at: string;
  updated_at: string;
  team: {
    id: number;
    area_id: number;
    name: string;
    short_name: string;
    tla: string;
    crest: string;
    address: string | null;
    website: string;
    founded: number;
    club_colors: string | null;
    venue: string;
    last_updated: string;
    created_at: string;
    updated_at: string;
  };
}

interface CompetitionInterface {
  id: number;
  name: string;
  code: string;
  type: string;
  emblem: string;
  area: any | null;
  start: string;
  end: string;
  currentSeason: any | null;
}

type Tab = "overview" | "matches" | "players";
type MatchFilter = "all" | "upcoming" | "past";

import { format, startOfWeek, endOfWeek } from "date-fns";
import CompetitionRect from "../components/CompetitionRect";
import Team from "../components/Team";

const TeamDetailPage = () => {
  const { teamId } = useLocalSearchParams<{ teamId?: string }>();
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [matchFilter, setMatchFilter] = useState<MatchFilter>("upcoming");
  const [teamData, setTeamData] = useState<TeamInterface | null>(null);
  const [playersData, setPlayersData] = useState<Player[]>([]);
  const [matches, setMatches] = useState<Fixture[]>([]);
  const [matchesofweek, setMatchesofweek] = useState<Fixture[]>([]);
  const [standings, setStandings] = useState<Standing[]>([]);
  const [competitions, setCompetitions] = useState<CompetitionInterface[]>([]);

  useEffect(() => {
    const fetchTeam = async () => {
      if (teamId) {
        try {
          const response: TeamDetailResponse = await getTeamDetails(teamId);
          console.log("Fetched team details in Page:", response);
          if (response.success && response.data) {
            setTeamData(response.data.team);
            setPlayersData(response.data.players);
            setCompetitions(response.data.competitions);
            // console.log('Fetched team data:', response.data.team);
            console.log("Fetched players data:", response.data.players);
            // console.log('Fetched competitions data:', response.data.competitions);
            // Fetch matches and standings after team details are fetched
            fetchMatches();
            fetchStandings();
            fetchMatchesForCurrentWeek();
          } else {
            console.error("Failed to fetch team details:", response.message);
          }
        } catch (error) {
          console.error("Error fetching team details:", error);
        }
      }
    };

    const fetchMatches = async () => {
      // console.log('Fetching matches for team:', teamId, competitions);
      if (teamId && competitions.length > 0) {
        try {
          let allMatches: Fixture[] = [];
          for (const competition of competitions) {
            const today = new Date();
            const oneYearBefore = new Date(today);
            oneYearBefore.setFullYear(today.getFullYear() - 1);
            const oneYearAfter = new Date(today);
            oneYearAfter.setFullYear(today.getFullYear() + 1);

            const response = await getTeamMatchesInCompetition(
              competition.id,
              teamId,
              oneYearBefore.toISOString().split("T")[0],
              oneYearAfter.toISOString().split("T")[0]
            );
            console.log(
              "Fetched matches for competition:",
              competition.id,
              response
            );
            console.log("Fetched competiton data:", competition);
            if (response.success && response.data && response.data.fixtures) {
              allMatches = allMatches.concat(response.data.fixtures);
            } else {
              console.error(
                "Failed to fetch fixtures or fixtures data is missing:",
                response
              );
            }
          }
          setMatches(allMatches);
          // console.log('Fetched matches:', allMatches);
        } catch (error) {
          console.error("Error fetching matches:", error);
        }
      }
    };

    const fetchStandings = async () => {
      if (teamId && competitions.length > 0) {
        try {
          // Assuming you want standings for the first competition
          const response = await getStandings({
            competition_id: competitions[0].id,
          });
          setStandings(response);
        } catch (error) {
          console.error("Error fetching standings:", error);
        }
      }
    };

    fetchTeam();
  }, [teamId]);
  const fetchMatchesForCurrentWeek = async () => {
    if (teamId && competitions.length > 0) {
      try {
        const today = new Date();
        const weekStart = startOfWeek(today, { weekStartsOn: 1 }); // Week starts on Monday
        const weekEnd = endOfWeek(today, { weekStartsOn: 1 });

        const dateFrom = format(weekStart, "yyyy-MM-dd");
        const dateTo = format(weekEnd, "yyyy-MM-dd");

        let allMatches1: Fixture[] = [];
        for (const competition of competitions) {
          const response = await getTeamMatchesInCompetition(
            competition.id,
            teamId,
            dateFrom,
            dateTo
          );
          if (response.success && response.data && response.data.fixtures) {
            allMatches1 = allMatches1.concat(response.data.fixtures);
          } else {
            console.error(
              "Failed to fetch fixtures or fixtures data is missing:",
              response
            );
          }
        }
        setMatchesofweek(allMatches1);
        console.log("Fetched matches for the current week:", allMatches1);
      } catch (error) {
        console.error("Error fetching matches for the current week:", error);
      }
    }
  };
  const renderOverviewTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {`Tuần ${format(
            startOfWeek(new Date(), { weekStartsOn: 1 }),
            "ww"
          )}: ${format(
            startOfWeek(new Date(), { weekStartsOn: 1 }),
            "dd-MM-yyyy"
          )} tới ${format(
            endOfWeek(new Date(), { weekStartsOn: 1 }),
            "dd-MM-yyyy"
          )}`}
        </Text>
        {matchesofweek.length > 0 ? (
          matchesofweek.map((match) => (
            <MatchResultCard key={match.id} fixture={match} />
          ))
        ) : (
          <Text style={styles.emptyStateText}>
            Không có trận đấu nào trong tuần này.
          </Text>
        )}
        <TouchableOpacity style={styles.seeMoreButton}>
          <Text style={styles.seeMoreText}>Xem thêm</Text>
          <Ionicons name="chevron-forward" size={16} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>League Table</Text>
        {standings.length > 0 ? (
          standings.map((standing) => (
            <View key={standing.id}>
              <Text>
                {standing.team.name} - {standing.position}
              </Text>
            </View>
          ))
        ) : (
          <Text>No standings available</Text>
        )}
        <TouchableOpacity style={styles.seeMoreButton}>
          <Text style={styles.seeMoreText}>Xem tất cả</Text>
          <Ionicons name="chevron-forward" size={16} color="#007AFF" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderMatchesTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            matchFilter === "all" && styles.activeFilterButton,
          ]}
          onPress={() => setMatchFilter("all")}
        >
          <Text
            style={[
              styles.filterText,
              matchFilter === "all" && styles.activeFilterText,
            ]}
          >
            Tất cả
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            matchFilter === "upcoming" && styles.activeFilterButton,
          ]}
          onPress={() => setMatchFilter("upcoming")}
        >
          <Text
            style={[
              styles.filterText,
              matchFilter === "upcoming" && styles.activeFilterText,
            ]}
          >
            Sắp tới
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            matchFilter === "past" && styles.activeFilterButton,
          ]}
          onPress={() => setMatchFilter("past")}
        >
          <Text
            style={[
              styles.filterText,
              matchFilter === "past" && styles.activeFilterText,
            ]}
          >
            Đã qua
          </Text>
        </TouchableOpacity>
      </View>
      <ScrollView>
        {matches
          .filter((match) => {
            const matchDate = new Date(match.utcDate);
            const now = new Date();

            if (matchFilter === "all") {
              return true;
            } else if (matchFilter === "upcoming") {
              return matchDate > now;
            } else if (matchFilter === "past") {
              return matchDate < now;
            }

            return false;
          })
          .map((match) => (
            <MatchResultCard key={match.id} fixture={match} />
          ))}
      </ScrollView>
    </View>
  );

  const renderPlayersTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.formationContainer}>
        <Text style={styles.formationText}>{teamData?.name} 4-3-3-2-1</Text>
        <View style={styles.field}>
          {playersData.slice(0, 11).map((player) => (
            <View
              key={player.id}
              style={[
                styles.playerDot,
                getPlayerPositionStyle(player.position),
              ]}
            >
              <Text style={styles.playerDotNumber}>
                {player.shirt_number !== null ? player.shirt_number : "?"}
              </Text>
              <Text style={styles.playerDotName}>
                {player.name.split(" ").pop() || player.name}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.playerListSection}>
        {playersData.map((player) => (
          <View key={player.id} style={styles.playerListItem}>
            <Text style={styles.playerListNumber}>
              {player.shirt_number !== null ? player.shirt_number : "?"}
            </Text>
            <Text style={styles.playerListName}>{player.name}</Text>
            <Text style={styles.playerListPosition}>
              {player.position || "Không có dữ liệu"}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const getPlayerPositionStyle = (position: string | null): ViewStyle => {
    const positionStyles: { [key: string]: ViewStyle } = {
      Goalkeeper: { top: "85%", left: "45%" }, // GK
      "Left-Back": { top: "65%", left: "15%" }, // LB
      "Centre-Back": { top: "65%", left: "35%" }, // LCB
      "Right-Centre-Back": { top: "65%", left: "55%" }, // RCB
      "Right-Back": { top: "65%", left: "75%" }, // RB
      "Defensive Midfield": { top: "45%", left: "30%" }, // LDM
      "Central Midfield": { top: "45%", left: "60%" }, // RDM
      "Left Midfield": { top: "25%", left: "15%" }, // LM
      "Attacking Midfield": { top: "25%", left: "45%" }, // CAM
      "Right Midfield": { top: "25%", left: "75%" }, // RM
      Striker: { top: "10%", left: "45%" }, // ST
    };

    return positionStyles[position || ""] || { top: "50%", left: "50%" }; // Default to center if position is unknown
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f8f8f8" }}>
      <Stack.Screen
        options={{
          title: teamData
            ? `Đội bóng ${teamData.name}`
            : `Đội bóng ${teamId || "Detail"}`,
        }}
      />
      <Header
        title={
          teamData
            ? `Đội bóng ${teamData.name}`
            : `Đội bóng ${teamId || "Detail"}`
        }
        showBack
      />
      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "overview" && styles.activeTabButton,
          ]}
          onPress={() => setActiveTab("overview")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "overview" && styles.activeTabText,
            ]}
          >
            Tổng quan
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "matches" && styles.activeTabButton,
          ]}
          onPress={() => setActiveTab("matches")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "matches" && styles.activeTabText,
            ]}
          >
            Trận đấu
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "players" && styles.activeTabButton,
          ]}
          onPress={() => setActiveTab("players")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "players" && styles.activeTabText,
            ]}
          >
            Cầu Thủ
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === "overview" && renderOverviewTab()}
      {activeTab === "matches" && renderMatchesTab()}
      {activeTab === "players" && renderPlayersTab()}
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  logo: {
    width: 50,
    height: 50,
    marginRight: 15,
  },
  emptyStateText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginVertical: 10,
  },
  headerText: {
    flex: 1,
  },
  teamName: {
    fontSize: 20,
    fontWeight: "bold",
  },
  teamCountry: {
    fontSize: 14,
    color: "#666",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tabButton: {
    flex: 1,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTabButton: {
    borderBottomColor: "#007AFF",
  },
  tabText: {
    fontSize: 16,
    color: "#666",
  },
  activeTabText: {
    color: "#007AFF",
    fontWeight: "bold",
  },
  tabContent: {
    flex: 1,
    padding: 15,
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  matchCardPlaceholder: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    marginBottom: 5,
  },
  matchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  matchTime: {
    alignSelf: "flex-end",
    color: "blue",
    fontSize: 12,
  },
  seeMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  seeMoreText: {
    color: "#007AFF",
    marginRight: 5,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingBottom: 5,
    marginBottom: 5,
  },
  tableHeaderText: {
    flex: 1,
    fontWeight: "bold",
    fontSize: 12,
    textAlign: "center",
    color: "#666",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 5,
    alignItems: "center",
  },
  tableCell: {
    flex: 1,
    fontSize: 12,
    textAlign: "center",
  },
  teamColumn: {
    flex: 3,
    textAlign: "left",
  },
  pointsCell: {
    fontWeight: "bold",
  },
  filterContainer: {
    flexDirection: "row",
    marginBottom: 15,
    justifyContent: "center",
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#eee",
    marginHorizontal: 5,
  },
  activeFilterButton: {
    backgroundColor: "#007AFF",
  },
  filterText: {
    color: "#333",
  },
  activeFilterText: {
    color: "#fff",
    fontWeight: "bold",
  },
  seasonMatchCard: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  seasonMatchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  seasonMatchInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  formationContainer: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    alignItems: "center",
  },
  formationText: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  field: {
    width: "100%",
    aspectRatio: 0.7,
    borderRadius: 8,
    position: "relative",
    borderWidth: 1,
    borderColor: "#fff",
    backgroundColor: "#4CAF50", // Fallback color
    backgroundImage: "D:CodeFootball_News_Appsrcassetsimages\footballfield.png",
    backgroundSize: "cover",
    backgroundPosition: "center",
  },
  playerDot: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "red",
    borderWidth: 1,
    borderColor: "#fff",
  },
  playerDotNumber: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  playerDotName: {
    color: "#fff",
    fontSize: 10,
  },
  playerListSection: {
    padding: 15,
  },
  playerListItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  playerListNumber: {
    fontSize: 16,
    fontWeight: "bold",
    width: 30,
  },
  playerListName: {
    fontSize: 16,
    flex: 1,
    marginLeft: 10,
  },
  playerListPosition: {
    fontSize: 14,
    color: "#666",
    width: 130,
    textAlign: "right",
  },
});

export default TeamDetailPage;
