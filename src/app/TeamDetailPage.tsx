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
import { useLocalSearchParams, Stack, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  getTeamDetails,
  getFixturesByCompetition,
  getStandings,
  getTeamMatchesInCompetition,
  getTeamCompetitionStats,
} from "@/src/services/APIs/API";
import MatchResultCard from "@/src/components/MatchResultCard";
import { Header } from "@/src/components/Header";
import { format, startOfWeek, endOfWeek } from "date-fns";
import CompetitionRect from "../components/CompetitionRect";
import Team from "../components/Team";
import { Fixture } from "@/src/interfaces/Fixtures";

interface TeamInterface {
  id: string;
  name: string;
  country: string;
}

interface Player {
  id: string;
  name: string;
  position: string | null;
  shirt_number: number | null;
}

interface Standing {
  id: string;
  team: {
    name: string;
  };
  position: number;
  played_games?: number;
  won?: number;
  draw?: number;
  lost?: number;
  points?: number;
  goals_for?: number;
  goals_against?: number;
  goal_difference?: number;
}

interface CompetitionInterface {
  id: string;
  name: string;
  type: string;
  emblem: string;
}

interface TeamStats {
  total_matches: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  clean_sheets: number;
  failed_to_score: number;
  home_wins: number;
  home_draws: number;
  home_losses: number;
  home_goals_for: number;
  home_goals_against: number;
  away_wins: number;
  away_draws: number;
  away_losses: number;
  away_goals_for: number;
  away_goals_against: number;
  form: string;
  biggest_win: MatchResult;
  biggest_loss: MatchResult;
  recent_fixtures: RecentFixture[];
}

interface MatchResult {
  id: number;
  date: string;
  home_team: {
    id: string;
    name: string;
    score: number;
  };
  away_team: {
    id: string;
    name: string;
    score: number;
  };
  goal_difference: number;
}

interface RecentFixture {
  id: number;
  date: string;
  home_team: {
    id: string;
    name: string;
    score: number;
  };
  away_team: {
    id: string;
    name: string;
    score: number;
  };
  status: string;
}

interface TeamStandingStats {
  position: number;
  playedGames: number;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  form: string;
}

interface TeamCompetitionStats {
  team: {
    id: number;
    name: string;
    shortName: string;
    tla: string;
    crest: string;
  };
  competition: {
    id: number;
    name: string;
    code: string;
    emblem: string;
  };
  season: {
    id: number;
    startDate: string;
    endDate: string;
    currentMatchday: number;
  };
  standings: TeamStandingStats;
  stats: TeamStats;
}

const TeamDetailPage = () => {
  const { teamId } = useLocalSearchParams<{ teamId?: string }>();
  const [activeTab, setActiveTab] = useState("overview");
  const [matchFilter, setMatchFilter] = useState("upcoming");
  const [teamData, setTeamData] = useState<TeamInterface | null>(null);
  const [playersData, setPlayersData] = useState<Player[]>([]);
  const [matches, setMatches] = useState<Fixture[]>([]);
  const [matchesofweek, setMatchesofweek] = useState<Fixture[]>([]);
  const [standings, setStandings] = useState<Standing[]>([]);
  const [competitions, setCompetitions] = useState<CompetitionInterface[]>([]);
  const [selectedCompetitionId, setSelectedCompetitionId] = useState<string | null>(null);
  const [teamStats, setTeamStats] = useState<TeamCompetitionStats | null>(null);
  const [loadingStats, setLoadingStats] = useState<boolean>(false);

  useEffect(() => {
    const fetchTeam = async () => {
      if (teamId) {
        try {
          const response = await getTeamDetails(teamId);
          if (response.success && response.data) {
            setTeamData(response.data.team);
            setPlayersData(response.data.players);
            // Log the competitions data to verify structure
            console.log("Team competitions:", response.data.competitions);
            setCompetitions(response.data.competitions);
          }
        } catch (error) {
          // handle error
        }
      }
    };
    fetchTeam();
  }, [teamId]);

  // Hàm để lấy các trận đấu đã qua hoặc sắp tới dựa trên filter
  const fetchFilteredMatches = async (filter: string) => {
    if (!teamId || competitions.length === 0) return;

    try {
      const today = new Date();
      let dateFrom: string;
      let dateTo: string;

      if (filter === "upcoming") {
        // Trận đấu sắp tới: từ hôm nay đến 6 tháng sau
        dateFrom = today.toISOString().split("T")[0];
        const sixMonthsLater = new Date(today);
        sixMonthsLater.setMonth(today.getMonth() + 6);
        dateTo = sixMonthsLater.toISOString().split("T")[0];
      } else if (filter === "past") {
        // Trận đấu đã qua: từ 6 tháng trước đến hôm nay
        const sixMonthsBefore = new Date(today);
        sixMonthsBefore.setMonth(today.getMonth() - 6);
        dateFrom = sixMonthsBefore.toISOString().split("T")[0];
        dateTo = today.toISOString().split("T")[0];
      } else {
        // Tất cả: lấy 3 tháng trước đến 3 tháng sau
        const threeMonthsBefore = new Date(today);
        threeMonthsBefore.setMonth(today.getMonth() - 3);
        dateFrom = threeMonthsBefore.toISOString().split("T")[0];

        const threeMonthsLater = new Date(today);
        threeMonthsLater.setMonth(today.getMonth() + 3);
        dateTo = threeMonthsLater.toISOString().split("T")[0];
      }

      let allMatches: Fixture[] = [];
      for (const competition of competitions) {
        const response = await getTeamMatchesInCompetition(
          competition.id,
          teamId,
          dateFrom,
          dateTo
        );
        if (response.success && response.data && response.data.fixtures) {
          allMatches = allMatches.concat(response.data.fixtures);
        }
      }

      // Sắp xếp theo thời gian
      allMatches.sort((a, b) => {
        const dateA = new Date(a.utcDate);
        const dateB = new Date(b.utcDate);
        // Sắp tới: thời gian tăng dần (gần nhất lên đầu)
        // Đã qua: thời gian giảm dần (gần đây nhất lên đầu)
        return filter === "past" ? dateB.getTime() - dateA.getTime() : dateA.getTime() - dateB.getTime();
      });

      setMatches(allMatches);
    } catch (error) {
      console.error("Error fetching filtered matches:", error);
    }
  };

  // Gọi API khi thay đổi filter
  useEffect(() => {
    if (competitions.length > 0 && teamId) {
      fetchFilteredMatches(matchFilter);
    }
  }, [matchFilter, competitions, teamId]);

  useEffect(() => {
    const fetchStandings = async (competitionId?: string) => {
      if (teamId && competitions.length > 0) {
        try {
          let idToFetch: string | undefined = competitionId;

          if (!idToFetch) {
            const leagueCompetition = competitions.find(comp => comp.type === "LEAGUE");
            if (leagueCompetition) {
              idToFetch = leagueCompetition.id;
            }
          }

          if (idToFetch) {
            const response = await getStandings({
              competition_id: idToFetch,
              team_id: teamId
            });

            if (response && response.data) {
              setStandings(response.data);
              setSelectedCompetitionId(idToFetch);
            }
          } else {
            setStandings([]);
          }
        } catch (error) {
          console.error("Error fetching standings:", error);
        }
      }
    };

    const fetchMatchesForCurrentWeek = async () => {
      if (teamId && competitions.length > 0) {
        try {
          const today = new Date();
          const weekStart = startOfWeek(today, { weekStartsOn: 1 });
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
            }
          }
          setMatchesofweek(allMatches1);
        } catch (error) {}
      }
    };

    if (competitions.length > 0 && teamId) {
      // Ban đầu gọi filter "upcoming" để hiển thị trận đấu sắp tới
      fetchFilteredMatches(matchFilter);

      // Find first league competition
      const firstLeague = competitions.find(comp => comp.type === "LEAGUE");
      if (firstLeague) {
        fetchStandings(firstLeague.id);
      }
      fetchMatchesForCurrentWeek();
    }
  }, [competitions, teamId]);

  // Thêm hàm fetchCompetitionStats
  const fetchCompetitionStats = async (teamId: string | number, competitionId: string | number) => {
    if (!teamId || !competitionId) return;

    try {
      setLoadingStats(true);
      const response = await getTeamCompetitionStats(teamId, competitionId);

      if (response && response.success && response.data) {
        console.log("Team stats loaded:", response.data);
        setTeamStats(response.data);
      }
    } catch (error) {
      console.error("Error fetching team stats:", error);
    } finally {
      setLoadingStats(false);
    }
  };

  // Thêm useEffect để fetchCompetitionStats khi selectedCompetitionId thay đổi
  useEffect(() => {
    if (teamId && selectedCompetitionId) {
      fetchCompetitionStats(teamId, selectedCompetitionId);
    }
  }, [selectedCompetitionId, teamId]);

  const renderOverviewTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Giải đấu tham gia</Text>
        {competitions.length > 0 ? (
          <View style={styles.competitionsContainer}>
            {competitions.map((competition) => (
              <View key={competition.id} style={styles.competitionItemContainer}>
                <TouchableOpacity
                  style={styles.competitionItem}
                  onPress={() => {
                    setSelectedCompetitionId(competition.id);
                  }}
                >
                  <Text style={styles.competitionName}>
                    {competition.name}
                  </Text>
                  <View style={[
                    styles.typeTagContainer,
                    competition.type === "LEAGUE"
                      ? styles.leagueTypeTag
                      : competition.type === "CUP"
                        ? styles.cupTypeTag
                        : styles.otherTypeTag
                  ]}>
                    <Text style={styles.typeTagText}>
                      {competition.type}
                    </Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.standingsButton}
                  onPress={() => router.push(`/CompetitionDetail?id=${competition.id}`)}
                >
                  <Text style={styles.standingsButtonText}>Chi tiết</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyStateText}>
            Không có giải đấu nào
          </Text>
        )}
      </View>


      {selectedCompetitionId && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Bảng xếp hạng: {competitions.find(c => c.id === selectedCompetitionId)?.name || 'Giải đấu'}
          </Text>
          {standings.length > 0 ? (
            <View style={styles.standingsTable}>
              <View style={styles.standingsHeader}>
                <Text style={[styles.standingsCell, styles.standingPositionCell]}>Vị trí</Text>
                <Text style={[styles.standingsCell, styles.standingTeamCell]}>CLB</Text>
                <Text style={[styles.standingsCell, styles.standingGamesCell]}>Tr</Text>
                <Text style={[styles.standingsCell, styles.standingPointsCell]}>Điểm</Text>
              </View>

              {standings.map((standing) => (
                <View
                  key={standing.id}
                  style={[
                    styles.standingsRow,
                    teamData && standing.team.name === teamData.name && styles.highlightedTeamRow
                  ]}
                >
                  <Text
                    style={[
                      styles.standingsCell,
                      styles.standingPositionCell,
                      standing.position <= 4 ? styles.topPositionText : null,
                      standing.position >= standings.length - 3 ? styles.bottomPositionText : null
                    ]}
                  >
                    {standing.position}
                  </Text>
                  <Text
                    style={[
                      styles.standingsCell,
                      styles.standingTeamCell,
                      teamData && standing.team.name === teamData.name && styles.highlightedTeamText
                    ]}
                  >
                    {standing.team.name}
                  </Text>
                  <Text style={[styles.standingsCell, styles.standingGamesCell]}>
                    {standing.played_games || '-'}
                  </Text>
                  <Text
                    style={[
                      styles.standingsCell,
                      styles.standingPointsCell,
                      teamData && standing.team.name === teamData.name && styles.highlightedTeamText
                    ]}
                  >
                    {standing.points || '-'}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyStateText}>Không có dữ liệu bảng xếp hạng</Text>
          )}
          <TouchableOpacity
            style={styles.seeMoreButton}
            onPress={() => router.push(`/Fixtures?competitionId=${selectedCompetitionId}&tab=standings`)}
          >
            <Text style={styles.seeMoreText}>Xem bảng xếp hạng đầy đủ</Text>
            <Ionicons name="chevron-forward" size={16} color="#007AFF" />
          </TouchableOpacity>
        </View>
      )}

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
        </Text>{matchesofweek.length > 0 ? (
          matchesofweek.map((match) => (
            <View key={match.id}>
              <MatchResultCard fixture={match} />
            </View>
          ))
        ) : (
          <Text style={styles.emptyStateText}>
            Không có trận đấu nào trong tuần này.
          </Text>
        )}
      </View>

      {selectedCompetitionId && teamStats && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thống kê {teamStats.competition.name}</Text>

          <View style={styles.statsContainer}>
            {/* Thông tin tổng quan */}
            <View style={styles.statRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{teamStats.stats.total_matches}</Text>
                <Text style={styles.statLabel}>Trận đã đấu</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{teamStats.standings.position}</Text>
                <Text style={styles.statLabel}>Vị trí BXH</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{teamStats.standings.points}</Text>
                <Text style={styles.statLabel}>Điểm</Text>
              </View>
            </View>

            {/* Thắng/Hòa/Thua */}
            <View style={styles.statRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{teamStats.stats.wins}</Text>
                <Text style={styles.statLabel}>Thắng</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{teamStats.stats.draws}</Text>
                <Text style={styles.statLabel}>Hòa</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{teamStats.stats.losses}</Text>
                <Text style={styles.statLabel}>Thua</Text>
              </View>
            </View>

            {/* Bàn thắng/lọt lưới */}
            <View style={styles.statRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{teamStats.stats.goals_for}</Text>
                <Text style={styles.statLabel}>Bàn thắng</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{teamStats.stats.goals_against}</Text>
                <Text style={styles.statLabel}>Lọt lưới</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{teamStats.stats.clean_sheets}</Text>
                <Text style={styles.statLabel}>Giữ sạch lưới</Text>
              </View>
            </View>

            {/* Sân nhà/Sân khách */}
            <View style={styles.statSectionTitle}>
              <Text style={styles.subSectionTitle}>Thành tích</Text>
            </View>

            <View style={styles.statTable}>
              <View style={styles.statTableHeaderRow}>
                <Text style={[styles.statTableHeader, { flex: 2 }]}>Địa điểm</Text>
                <Text style={[styles.statTableHeader, { flex: 1 }]}>Thắng</Text>
                <Text style={[styles.statTableHeader, { flex: 1 }]}>Hòa</Text>
                <Text style={[styles.statTableHeader, { flex: 1 }]}>Thua</Text>
                <Text style={[styles.statTableHeader, { flex: 1 }]}>GF</Text>
                <Text style={[styles.statTableHeader, { flex: 1 }]}>GA</Text>
              </View>
              <View style={styles.statTableRow}>
                <Text style={[styles.statTableCell, { flex: 2 }]}>Sân nhà</Text>
                <Text style={[styles.statTableCell, { flex: 1 }]}>{teamStats.stats.home_wins}</Text>
                <Text style={[styles.statTableCell, { flex: 1 }]}>{teamStats.stats.home_draws}</Text>
                <Text style={[styles.statTableCell, { flex: 1 }]}>{teamStats.stats.home_losses}</Text>
                <Text style={[styles.statTableCell, { flex: 1 }]}>{teamStats.stats.home_goals_for}</Text>
                <Text style={[styles.statTableCell, { flex: 1 }]}>{teamStats.stats.home_goals_against}</Text>
              </View>
              <View style={styles.statTableRow}>
                <Text style={[styles.statTableCell, { flex: 2 }]}>Sân khách</Text>
                <Text style={[styles.statTableCell, { flex: 1 }]}>{teamStats.stats.away_wins}</Text>
                <Text style={[styles.statTableCell, { flex: 1 }]}>{teamStats.stats.away_draws}</Text>
                <Text style={[styles.statTableCell, { flex: 1 }]}>{teamStats.stats.away_losses}</Text>
                <Text style={[styles.statTableCell, { flex: 1 }]}>{teamStats.stats.away_goals_for}</Text>
                <Text style={[styles.statTableCell, { flex: 1 }]}>{teamStats.stats.away_goals_against}</Text>
              </View>
            </View>

            {/* Phong độ gần đây */}
            <View style={styles.statSectionTitle}>
              <Text style={styles.subSectionTitle}>Phong độ gần đây</Text>
            </View>

            <View style={styles.formContainer}>
              {teamStats.stats.form.split('').map((result, index) => (
                <View
                  key={index}
                  style={[
                    styles.formBadge,
                    result === 'W' ? styles.formWin :
                    result === 'D' ? styles.formDraw :
                    styles.formLoss
                  ]}
                >
                  <Text style={styles.formText}>
                    {result === 'W' ? 'T' : result === 'D' ? 'H' : 'B'}
                  </Text>
                </View>
              ))}
            </View>

            {/* Chiến thắng/thua lớn nhất */}
            <View style={styles.statSectionTitle}>
              <Text style={styles.subSectionTitle}>Kỷ lục mùa giải</Text>
            </View>

            <View style={styles.recordContainer}>
              <View style={styles.recordItem}>
                <Text style={styles.recordTitle}>Chiến thắng lớn nhất</Text>
                <View style={styles.recordMatch}>
                  <Text style={styles.recordTeam}>{teamStats.stats.biggest_win.home_team.name}</Text>
                  <Text style={styles.recordScore}>
                    {teamStats.stats.biggest_win.home_team.score} - {teamStats.stats.biggest_win.away_team.score}
                  </Text>
                  <Text style={styles.recordTeam}>{teamStats.stats.biggest_win.away_team.name}</Text>
                </View>
                <Text style={styles.recordDate}>
                  {new Date(teamStats.stats.biggest_win.date).toLocaleDateString('vi-VN')}
                </Text>
              </View>

              <View style={styles.recordItem}>
                <Text style={styles.recordTitle}>Thua đậm nhất</Text>
                <View style={styles.recordMatch}>
                  <Text style={styles.recordTeam}>{teamStats.stats.biggest_loss.home_team.name}</Text>
                  <Text style={styles.recordScore}>
                    {teamStats.stats.biggest_loss.home_team.score} - {teamStats.stats.biggest_loss.away_team.score}
                  </Text>
                  <Text style={styles.recordTeam}>{teamStats.stats.biggest_loss.away_team.name}</Text>
                </View>
                <Text style={styles.recordDate}>
                  {new Date(teamStats.stats.biggest_loss.date).toLocaleDateString('vi-VN')}
                </Text>
              </View>
            </View>

            {/* 5 trận gần nhất */}
            <View style={styles.statSectionTitle}>
              <Text style={styles.subSectionTitle}>5 trận gần đây</Text>
            </View>

            <View style={styles.recentFixtures}>
              {teamStats.stats.recent_fixtures.map((fixture, index) => (
                <View key={index} style={styles.recentFixture}>
                  <Text style={styles.fixtureDate}>
                    {new Date(fixture.date).toLocaleDateString('vi-VN')}
                  </Text>
                  <View style={styles.fixtureTeams}>
                    <Text
                      style={[
                        styles.fixtureTeam,
                        fixture.home_team.id === teamData?.id.toString() ? styles.highlightedTeam : {}
                      ]}
                    >
                      {fixture.home_team.name}
                    </Text>
                    <Text style={styles.fixtureScore}>
                      {fixture.home_team.score} - {fixture.away_team.score}
                    </Text>
                    <Text
                      style={[
                        styles.fixtureTeam,
                        fixture.away_team.id === teamData?.id.toString() ? styles.highlightedTeam : {}
                      ]}
                    >
                      {fixture.away_team.name}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );


  const renderMatchesTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.filterContainer}>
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
        {matches.length > 0 ? (
          matches.map((match) => (
            <View key={match.id} style={styles.matchCardWrapper}>
              <MatchResultCard fixture={match} />
            </View>
          ))
        ) : (
          <Text style={styles.emptyStateText}>
            Không có trận đấu nào {matchFilter === "upcoming" ? "sắp tới" : "đã qua"}
          </Text>
        )}
      </ScrollView>
    </View>
  );
  const renderPlayersTab = () => (
    <ScrollView style={styles.tabContent}>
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
  return (
    <View style={{ flex: 1, backgroundColor: "#f8f8f8" }}>
      <Stack.Screen
        options={{
          title: teamData
            ? `Đội bóng ${teamData.name}`
            : `Đội bóng ${teamId || "Detail"}`,
          headerShown: false,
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
            Cầu thủ
          </Text>
        </TouchableOpacity>
      </View>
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
  },  playerListPosition: {
    fontSize: 14,
    color: "#666",
    width: 130,
    textAlign: "right",
  },  matchCardWrapper: {
    width: '100%',
    marginBottom: 10,
    marginLeft: 10,
    alignItems: 'center',
  },
  competitionsContainer: {
    flexDirection: 'column',
    marginVertical: 5,
  },  competitionItem: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },competitionName: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  typeTagContainer: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    minWidth: 60,
    alignItems: 'center',
  },
  typeTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  leagueTypeTag: {
    backgroundColor: '#16a34a', // Green for leagues
  },
  cupTypeTag: {
    backgroundColor: '#ca8a04', // Gold/yellow for cups
  },  otherTypeTag: {
    backgroundColor: '#6366f1', // Purple for other types
  },
  competitionItemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  standingsButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 10,
  },  standingsButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },  activeStandingsButton: {
    backgroundColor: '#1d4ed8', // Darker blue for active state
  },  standingsTable: {
    marginVertical: 10,
  },
  standingsHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    paddingBottom: 6,
    marginBottom: 6,
  },
  standingsRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  standingsCell: {
    fontSize: 14,
  },
  standingPositionCell: {
    width: 40,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  standingTeamCell: {
    flex: 1,
  },
  standingPointsCell: {
    width: 40,
    textAlign: 'right',
    fontWeight: 'bold',
  },
  standingGamesCell: {
    width: 30,
    textAlign: 'center',
  },
  highlightedTeamRow: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 6,
  },
  highlightedTeamText: {
    fontWeight: 'bold',
    color: '#1d4ed8',
  },
  topPositionText: {
    color: '#16a34a', // Green for top positions
    fontWeight: 'bold',
  },
  bottomPositionText: {
    color: '#ef4444', // Red for relegation positions
    fontWeight: 'bold',
  },
  statsContainer: {
    marginTop: 10,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#f4f4f8',
    borderRadius: 8,
    marginHorizontal: 5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  statSectionTitle: {
    marginVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eaeaea',
    paddingBottom: 5,
  },
  subSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  statTable: {
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#eaeaea',
    borderRadius: 8,
    overflow: 'hidden',
  },
  statTableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#f4f4f8',
    padding: 10,
  },
  statTableHeader: {
    fontWeight: 'bold',
    fontSize: 13,
    textAlign: 'center',
  },
  statTableRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#eaeaea',
    padding: 10,
  },
  statTableCell: {
    fontSize: 13,
    textAlign: 'center',
  },
  formContainer: {
    flexDirection: 'row',
    marginVertical: 10,
    justifyContent: 'center',
  },
  formBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 5,
  },
  formWin: {
    backgroundColor: '#22c55e',
  },
  formDraw: {
    backgroundColor: '#f59e0b',
  },
  formLoss: {
    backgroundColor: '#ef4444',
  },
  formText: {
    color: 'white',
    fontWeight: 'bold',
  },
  recordContainer: {
    marginVertical: 10,
  },
  recordItem: {
    backgroundColor: '#f4f4f8',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  recordTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
    color: '#333',
  },
  recordMatch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 5,
  },
  recordTeam: {
    fontSize: 13,
    flex: 1,
  },
  recordScore: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 10,
  },
  recordDate: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  recentFixtures: {
    marginVertical: 10,
  },
  recentFixture: {
    backgroundColor: '#f4f4f8',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  fixtureDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  fixtureTeams: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fixtureTeam: {
    fontSize: 13,
    flex: 1,
  },
  fixtureScore: {
    fontSize: 14,
    fontWeight: 'bold',
    marginHorizontal: 10,
  },
  highlightedTeam: {
    fontWeight: 'bold',
    // color: Colors.primary,
  },
});

export default TeamDetailPage;
