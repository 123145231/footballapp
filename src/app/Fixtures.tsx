import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, Stack, router } from 'expo-router';
import { Colors } from '@/src/constants/Colors';
import { Fixture, Team } from '@/src/interfaces/Fixtures';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Ionicons } from '@expo/vector-icons';
import { getFixturesByCompetition, getStandings, getTeams, getTeamFavorite, addFavoriteTeam, deleteFavoriteTeam, FixturePinnedStatus, FixtureUnPinnedStatus } from '@/src/services/APIs/API';
import { Header } from '@/src/components/Header';
import Standings from '@/src/components/Standings';

interface FixtureSection {
  title: string; // Ngày tháng dạng 'DD/MM/YYYY' hoặc tiêu đề khác
  data: Fixture[];
}

// Hàm tiện ích định dạng ngày YYYY-MM-DD
const formatDateISO = (date: Date): string => {
    return date.toISOString().split('T')[0];
};

// Hàm tiện ích thêm/bớt ngày
const addDays = (date: Date, days: number): Date => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

const formatDate = (date: Date): string => {
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

const FixturesScreen = () => {
  const { competitionId, competitionName, tab } = useLocalSearchParams<{ competitionId: string, competitionName?: string, tab?: string }>();
  const [allFixtures, setAllFixtures] = useState<Fixture[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingPrevious, setLoadingPrevious] = useState(false);
  const [loadingNext, setLoadingNext] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<"fixtures" | "standings" | "teams">(
    tab === "standings" ? "standings" : tab === "teams" ? "teams" : "fixtures"
  );
  const [standings, setStandings] = useState<any[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loadingStandings, setLoadingStandings] = useState(false);
  const [loadingTeams, setLoadingTeams] = useState(false);
  const [standingsError, setStandingsError] = useState<string | null>(null);
  const [teamsError, setTeamsError] = useState<string | null>(null);
  const [favoriteTeams, setFavoriteTeams] = useState<number[]>([]);

  // Thêm useEffect để load danh sách đội yêu thích
  useEffect(() => {
    const loadFavoriteTeams = async () => {
      try {
        const response = await getTeamFavorite();
        if (response?.success) {
          const teamIds = response.data.teams.map((team: any) => team.id);
          setFavoriteTeams(teamIds);
        }
      } catch (error) {
        console.error('Error loading favorite teams:', error);
      }
    };

    if (selectedTab === 'teams') {
      loadFavoriteTeams();
    }
  }, [selectedTab]);

  const toggleFavoriteTeam = async (teamId: number) => {
    try {
      if (favoriteTeams.includes(teamId)) {
        const response = await deleteFavoriteTeam(teamId);
        if (response?.success) {
          setFavoriteTeams(favoriteTeams.filter(id => id !== teamId));
        }
      } else {
        const response = await addFavoriteTeam(teamId);
        if (response?.success) {
          setFavoriteTeams([...favoriteTeams, teamId]);
        }
      }
    } catch (error) {
      console.error('Error toggling favorite team:', error);
    }
  };

  // Fetch standings when tab changes to standings
  useEffect(() => {
    if (selectedTab === 'standings' && competitionId) {
      const fetchStandings = async () => {
        setLoadingStandings(true);
        setStandingsError(null);
        try {
          const response = await getStandings({ competition_id: competitionId });
          if (response && response.success) {
            setStandings(response.data);
          } else {
            setStandingsError(response?.message || 'Không thể tải bảng xếp hạng');
          }
        } catch (error) {
          console.error('Error fetching standings:', error);
          setStandingsError('Đã xảy ra lỗi khi tải bảng xếp hạng');
        } finally {
          setLoadingStandings(false);
        }
      };

      fetchStandings();
    }
  }, [selectedTab, competitionId]);

  // Thêm useEffect để fetch danh sách đội
  useEffect(() => {
    if (selectedTab === 'teams' && competitionId) {
      const fetchTeams = async () => {
        setLoadingTeams(true);
        setTeamsError(null);
        try {
          const response = await getTeams({ competition_id: competitionId });
          if (response?.success) {
            setTeams(response.data.teams || []);
          } else {
            setTeamsError(response?.message || 'Không thể tải danh sách đội');
          }
        } catch (error: any) {
          console.error('Error fetching teams:', error);
          setTeamsError('Đã xảy ra lỗi khi tải danh sách đội');
        } finally {
          setLoadingTeams(false);
        }
      };

      fetchTeams();
    }
  }, [selectedTab, competitionId]);

  const sectionListRef = useRef<SectionList>(null);

  const [hasMorePrevious, setHasMorePrevious] = useState(true);
  const [hasMoreNext, setHasMoreNext] = useState(true);

  const [oldestDateLoaded, setOldestDateLoaded] = useState<Date | null>(null);
  const [newestDateLoaded, setNewestDateLoaded] = useState<Date | null>(null);

  const [lastFetchTime, setLastFetchTime] = useState<number>(0);
  const FETCH_COOLDOWN = 500;

  const [currentTimeRange, setCurrentTimeRange] = useState({
    start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  });

  // Sửa lại useEffect để chỉ tải các trận đấu từ ngày hiện tại trở đi
  useEffect(() => {
    const now = new Date();
    console.log('Current date:', now); // Để debug và xác nhận ngày hiện tại đúng

    // Chỉ lấy dữ liệu từ ngày hiện tại đến 1.5 tháng sau
    const todayFormatted = formatDateISO(addDays(now ,-1)); // Ngày hiện tại -1
    const initialDateFrom = todayFormatted; // Bắt đầu từ ngày hiện tại
    const initialDateTo = formatDateISO(addDays(now, 45)); // 1.5 tháng sau

    // Log chi tiết để debug
    console.log(`Today: ${now.toISOString()}`);
    console.log(`Date + 45 days: ${addDays(now, 45).toISOString()}`);
    console.log(`Loading fixtures from ${initialDateFrom} to ${initialDateTo}`);

    if (new Date(initialDateFrom).getTime() > new Date(initialDateTo).getTime()) {
      console.error('Invalid date range: dateFrom is after dateTo');
      setError('Lỗi khoảng thời gian không hợp lệ');
      setLoadingInitial(false);
      return;
    }

    fetchFixtures({ dateFrom: initialDateFrom, dateTo: initialDateTo }, 'initial');
  }, [fetchFixtures]);

  // Giữ nguyên sections với thứ tự thời gian
  const sections = useMemo((): FixtureSection[] => {
    const grouped: { [key: string]: Fixture[] } = {};
    allFixtures.forEach(fixture => {
      const dateStr = new Date(fixture.utcDate).toLocaleDateString('vi-VN', {
        weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric'
      });
      if (!grouped[dateStr]) {
        grouped[dateStr] = [];
      }
      grouped[dateStr].push(fixture);
    });

    return Object.keys(grouped).sort((a, b) => {
      const dateA = new Date(a.split(', ')[1].split('/').reverse().join('-'));
      const dateB = new Date(b.split(', ')[1].split('/').reverse().join('-'));
      return dateA.getTime() - dateB.getTime();
    }).map(dateStr => ({
      title: dateStr,
      data: grouped[dateStr],
    }));
  }, [allFixtures]);
  const renderContent = () => {
    if (selectedTab === 'standings') {
      return (        <View style={styles.standingsContainer}>
          {competitionName && (
            <Text style={styles.competitionTitle}>{competitionName}</Text>
          )}
          <Standings
            standings={standings}
            loading={loadingStandings}
            error={standingsError}
          />
        </View>
      );
    }

    if (selectedTab === 'teams') {
      return renderTeams();
    }

    // Hiển thị danh sách trận đấu
    if (loadingInitial) {
      return (
        <View style={styles.initialLoadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
        </View>
      );
    }

    if (error) {
      return <Text style={[styles.centered, styles.errorText]}>{error}</Text>;
    }

    if (allFixtures.length === 0) {
      return <Text style={styles.centered}>Không có trận đấu nào trong khoảng thời gian này.</Text>;
    }

    return (
      <SectionList
        ref={sectionListRef}
        sections={sections}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={renderFixtureItem}
        renderSectionHeader={renderSectionHeader}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.listContainer}
        onEndReached={handleLoadNext}
        onEndReachedThreshold={0.7}
        refreshControl={
          <RefreshControl
            refreshing={loadingPrevious}
            onRefresh={handleLoadPrevious}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        initialNumToRender={20}
        maxToRenderPerBatch={10}
        windowSize={10}
      />
    );
  };

  const fetchFixtures = useCallback(async (params: { dateFrom?: string; dateTo?: string} = {}, loadDirection: 'initial' | 'previous' | 'next') => {
    const now = Date.now();
    if (now - lastFetchTime < FETCH_COOLDOWN) {
      console.log('Fetch prevented: too soon after last fetch');
      return;
    }
    setLastFetchTime(now);

    if (!competitionId) {
      setError('Missing Competition ID');
      setLoadingInitial(false);
      return;
    }

    if (loadDirection === 'initial') setLoadingInitial(true);
    if (loadDirection === 'previous') setLoadingPrevious(true);
    if (loadDirection === 'next') setLoadingNext(true);
    setError(null);

    const requestParams = {
      ...params,
      perPage: 50
    };

    try {
      // Kiểm tra xem dateFrom có sau dateTo không
      if (requestParams.dateFrom && requestParams.dateTo) {
        const fromTime = new Date(requestParams.dateFrom).getTime();
        const toTime = new Date(requestParams.dateTo).getTime();
        if (fromTime > toTime) {
          console.error('Invalid date range: dateFrom is after dateTo', requestParams);
          setError('Lỗi khoảng thời gian không hợp lệ');
          setLoadingInitial(false);
          setLoadingPrevious(false);
          setLoadingNext(false);
          return;
        }
      }

      console.log(`Fetching fixtures with params:`, requestParams);
      const response = await getFixturesByCompetition(competitionId, requestParams);

      if (response && response.success) {
        // console.log(response);
        const newFixtures = response.data.fixtures;
        console.log(`Fetched ${newFixtures.length} new fixtures for ${loadDirection}.`);

        if (newFixtures.length === 0) {
          if (loadDirection === 'previous') setHasMorePrevious(false);
          if (loadDirection === 'next') setHasMoreNext(false);
        } else {
          // Cập nhật khoảng thời gian hiện tại
          if (loadDirection === 'previous') {
            setCurrentTimeRange(prev => ({
              ...prev,
              start: new Date(params.dateFrom || prev.start)
            }));
          } else if (loadDirection === 'next') {
            setCurrentTimeRange(prev => ({
              ...prev,
              end: new Date(params.dateTo || prev.end)
            }));
          }

          setAllFixtures(prevFixtures => {
            const fixtureMap = new Map<number, Fixture>();
            prevFixtures.forEach(f => fixtureMap.set(f.id, f));
            newFixtures.forEach(f => fixtureMap.set(f.id, f));
            const combined = Array.from(fixtureMap.values());
            combined.sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());

            if (combined.length > 0) {
              const oldestDate = new Date(combined[0].utcDate);
              const newestDate = new Date(combined[combined.length - 1].utcDate);

              // Đảm bảo cập nhật oldestDateLoaded và newestDateLoaded
              if (loadDirection === 'previous' || loadDirection === 'initial') {
                console.log(`Updating oldest date to: ${oldestDate}`);
                setOldestDateLoaded(oldestDate);
              }
              if (loadDirection === 'next' || loadDirection === 'initial') {
                console.log(`Updating newest date to: ${newestDate}`);
                setNewestDateLoaded(newestDate);
              }
            }
            return combined;
          });
        }
      } else {
        setError(response.message || "Can't load fixtures.");
      }
    } catch (err: any) {
      console.error('Fetch Fixtures Error:', err);
      setError(err.message || "Error loading data.");
    } finally {
      setLoadingInitial(false);
      setLoadingPrevious(false);
      setLoadingNext(false);
    }
  }, [competitionId, lastFetchTime]);

  // Sửa lại handleLoadPrevious để tải dữ liệu dựa trên ngày cũ nhất đã tải
  const handleLoadPrevious = useCallback(() => {
    if (loadingPrevious || !hasMorePrevious) return;
    console.log('Loading previous matches...');

    // Nếu đã có dữ liệu cũ nhất, tải thêm 30 ngày trước ngày đó
    if (oldestDateLoaded) {
      const dateTo = formatDateISO(addDays(oldestDateLoaded, -1)); // Ngày trước ngày cũ nhất
      const dateFrom = formatDateISO(addDays(oldestDateLoaded, -30)); // 30 ngày trước ngày cũ nhất

      console.log(`Loading past matches from ${dateFrom} to ${dateTo}`);
      fetchFixtures({ dateFrom, dateTo }, 'previous');
    }
    // Nếu chưa có dữ liệu cũ nhất (lần đầu pull-to-refresh)
    else {
      const now = new Date();
      const dateTo = formatDateISO(addDays(now, -1)); // Ngày hôm qua
      const dateFrom = formatDateISO(addDays(now, -30)); // 1 tháng trước

      console.log(`Loading initial past matches from ${dateFrom} to ${dateTo}`);
      fetchFixtures({ dateFrom, dateTo }, 'previous');
    }
  }, [loadingPrevious, hasMorePrevious, oldestDateLoaded, fetchFixtures]);

  const handleLoadNext = useCallback(() => {
    if (loadingNext || !newestDateLoaded || !hasMoreNext) return;
    console.log('Loading next matches...');

    // Tải thêm 14 ngày dữ liệu trong tương lai
    const dateFrom = formatDateISO(addDays(newestDateLoaded, 1));
    const dateTo = formatDateISO(addDays(newestDateLoaded, 14));

    console.log(`Loading matches from ${dateFrom} to ${dateTo}`);
    fetchFixtures({ dateFrom, dateTo }, 'next');
  }, [loadingNext, newestDateLoaded, hasMoreNext, fetchFixtures]);

  // Sửa lại renderHeader để bỏ nút tải thêm
  const renderHeader = useCallback(() => {
    return (
      <View style={styles.headerContainer}>
        {loadingPrevious ? (
          <ActivityIndicator size="small" color={Colors.primary} style={styles.headerLoading} />
        ) : null}
        <Text style={styles.dateRangeText}>
          {`Trận đấu từ ${formatDate(currentTimeRange.start)} đến ${formatDate(currentTimeRange.end)}`}
        </Text>
      </View>
    );
  }, [currentTimeRange, loadingPrevious]);

  const renderFooter = () => {
    if (!loadingNext) return null;
    return (
      <View style={styles.footerContainer}>
        <ActivityIndicator size="small" color={Colors.primary} />
      </View>
    );
  };

  const renderSectionHeader = ({ section }: { section: FixtureSection }) => (
    <View style={styles.sectionHeaderContainer}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      {/* Có thể bỏ icon chevron ở đây nếu không cần ẩn/hiện */}
    </View>
  );

  const handleFixturePress = (fixtureId: number) => {
    // Kiểm tra trạng thái của trận đấu
    const fixture = allFixtures.find(f => f.id === fixtureId);
    if (!fixture) return;

    if (fixture.status === 'TIMED' || fixture.status === 'SCHEDULED') {
      // Chuyển đến màn hình dự đoán
      router.push({
        pathname: "/MatchPrediction",
        params: { id: fixtureId }
      });    } else {
      // Chuyển đến màn hình chi tiết trận đấu thông thường
      router.push({
        pathname: "/FixtureDetail",
        params: { id: fixtureId }
      });
    }
  };
  const togglePinned = async (fixtureId: number) => {
    try {
      // Find the fixture to get its current isPinned state
      const fixture = allFixtures.find(f => f.id === fixtureId);
      if (!fixture) return;

      // Update UI first (optimistic update)
      setAllFixtures(prev => prev.map(f =>
        f.id === fixtureId
          ? { ...f, isPinned: !f.isPinned }
          : f
      ));

      // Call the appropriate API based on current pin state
      if (!fixture.isPinned) {
        await FixturePinnedStatus(fixtureId);
      } else {
        await FixtureUnPinnedStatus(fixtureId);
      }
    } catch (error) {
      console.error('Error toggling pin status:', error);
      // Revert the optimistic update if the API call fails
    }
  };

  const renderFixtureItem = ({ item }: { item: Fixture }) => {
    const formatTime = (utcDate: string): string => {
      const date = new Date(utcDate);
      if (item.status === 'IN_PLAY' || item.status === 'PAUSED') {
        return "--'"; // Placeholder phút
      }
      return date.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    };

    const defaultCrest = require('@/src/assets/images/default-crest.png');

    return (      <TouchableOpacity
        style={[
          styles.fixtureItemContainer,
          item.isPinned && styles.pinnedFixtureContainer
        ]}
        onPress={() => handleFixturePress(item.id)}
      >
        <View style={styles.teamColumn}>
          <View style={styles.teamRow}>
            <Image
              source={item.homeTeam?.crest ? { uri: item.homeTeam.crest } : defaultCrest}
              style={styles.teamCrest}
              onError={(e) => console.log(`Error loading crest for ${item.homeTeam?.name}`)} // Log lỗi tải ảnh
            />
            <Text style={styles.teamName} numberOfLines={1}>{item.homeTeam?.name ?? 'N/A'}</Text>
          </View>
          <View style={styles.teamRow}>
            <Image
              source={item.awayTeam?.crest ? { uri: item.awayTeam.crest } : defaultCrest}
              style={styles.teamCrest}
              onError={(e) => console.log(`Error loading crest for ${item.awayTeam?.name}`)} // Log lỗi tải ảnh
            />
            <Text style={styles.teamName} numberOfLines={1}>{item.awayTeam?.name ?? 'N/A'}</Text>
          </View>
        </View>

        <View style={styles.timeColumn}>
          <Text
            style={[
              styles.matchTime,
              (item.status === 'IN_PLAY' || item.status === 'PAUSED') &&
                styles.matchTimefixtures,
            ]}
          >
            {formatTime(item.utcDate)}
          </Text>
        </View>

        <View style={styles.scoreColumn}>
          <Text style={styles.scoreText}>{item.score?.fullTime?.home ?? '-'}</Text>
          <Text style={styles.scoreText}>{item.score?.fullTime?.away ?? '-'}</Text>
        </View>

        {/* Pin icon for upcoming matches (SCHEDULED or TIMED) */}
        {(item.status === 'SCHEDULED' || item.status === 'TIMED') && (
          <TouchableOpacity
            style={styles.pinButton}
            onPress={(e) => {
              e.stopPropagation(); // Prevent triggering the parent TouchableOpacity
              togglePinned(item.id);
            }}
          >
            <Ionicons
              name={item.isPinned ? "pin" : "pin-outline"}
              size={16}
              color={item.isPinned ? "#FF9800" : "#888"}
            />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };

  const renderTeams = () => {
    if (loadingTeams) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Đang tải danh sách đội...</Text>
        </View>
      );
    }

    if (teamsError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{teamsError}</Text>
        </View>
      );
    }

    if (teams.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Không có dữ liệu đội</Text>
        </View>
      );
    }

    return (
      <ScrollView style={styles.teamsContainer}>
        {teams.map((team) => (
          <TouchableOpacity
            key={team.id}
            style={styles.teamItem}
            onPress={() => {
              router.push({
                pathname: "/team/[teamId]",
                params: { teamId: team.id.toString() }
              });
            }}
          ><Image
              source={team.crest ? { uri: team.crest } : require('@/src/assets/images/default-crest.png')}
              style={styles.teamLogo}
            />
            <View style={styles.teamInfo}>
              <Text style={styles.teamFullName}>{team.name}</Text>
              <Text style={styles.teamShortName}>{team.short_name}</Text>
            </View>
            <TouchableOpacity
              style={styles.favoriteButton}
              onPress={(e) => {
                e.stopPropagation();
                toggleFavoriteTeam(team.id);
              }}
            >
              <FontAwesome
                name={favoriteTeams.includes(team.id) ? "star" : "star-o"}
                size={24}
                color={favoriteTeams.includes(team.id) ? "#FFD700" : "#ccc"}
              />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      <Header title="Danh sách trận đấu" showBack />
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, selectedTab === 'fixtures' && styles.tabButtonActive]}
          onPress={() => setSelectedTab('fixtures')}
        >
          <Text style={[styles.tabText, selectedTab === 'fixtures' && styles.tabTextActive]}>Trận đấu</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, selectedTab === 'standings' && styles.tabButtonActive]}
          onPress={() => setSelectedTab('standings')}
        >
          <Text style={[styles.tabText, selectedTab === 'standings' && styles.tabTextActive]}>BXH</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, selectedTab === 'teams' && styles.tabButtonActive]}
          onPress={() => setSelectedTab('teams')}
        >
          <Text style={[styles.tabText, selectedTab === 'teams' && styles.tabTextActive]}>Đội</Text>
        </TouchableOpacity>
      </View>
        {renderContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    textAlign: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
  },
  listContainer: {
      paddingHorizontal: 15,
      paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  pinButton: {
    padding: 8,
    marginLeft: 5,
  },
  sectionHeaderContainer: {
    backgroundColor: '#E9ECEF', // Màu nền header section
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginTop: 10,
    marginBottom: 5,
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#495057',
  },  fixtureItemContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 8,
    paddingVertical: 10, // Giảm padding dọc một chút
    paddingHorizontal: 10,
    marginBottom: 6, // Giảm khoảng cách item
    alignItems: 'center',
     elevation: 1,
     shadowColor: '#000',
     shadowOffset: { width: 0, height: 1 },
     shadowOpacity: 0.05,
     shadowRadius: 1,
  },
  pinnedFixtureContainer: {
    backgroundColor: '#FFF9C4', // Light yellow background for pinned fixtures
    borderLeftWidth: 3,
    borderLeftColor: '#FF9800',
  },
  teamColumn: {
    flex: 1,
    marginRight: 10,
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  teamCrest: {
    width: 18, // Kích thước logo nhỏ hơn
    height: 18,
    marginRight: 8,
  },
  teamName: {
    fontSize: 14, // Giữ nguyên hoặc giảm nhẹ
    color: '#333',
  },
  timeColumn: { // Giữ nguyên tên này
    width: 45,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
  },
  matchTime: {
    fontSize: 13,
    color: '#555',
    fontWeight: '500',
  },
   matchTimefixtures: {
       fontSize: 13,
       color: Colors.primary,
       fontWeight: 'bold',
   },
  scoreColumn: {
    width: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    lineHeight: 20,
  },
  headerContainer: {
    padding: 10,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  headerLoading: {
    marginBottom: 8,
  },
  footerContainer: {
    padding: 15,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  initialLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    color: Colors.primary,
    fontSize: 14,
  },
  dateRangeText: {
    fontSize: 12,
    color: '#666',
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 10,
  },
  tabButton: {
    padding: 10,
  },
  tabButtonActive: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: 16,
  },
  tabTextActive: {
    fontWeight: 'bold',
  },
  loadMorePastButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    marginBottom: 10,
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },  loadMorePastText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  standingsContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  competitionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    padding: 15,
    color: Colors.primary,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  teamsContainer: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
  },
  teamItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  teamLogo: {
    width: 40,
    height: 40,
    marginRight: 12,
  },
  teamInfo: {
    flex: 1,
  },
  teamFullName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  teamShortName: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  favoriteButton: {
    padding: 8,
    marginLeft: 'auto',
  },
});

export default FixturesScreen;
