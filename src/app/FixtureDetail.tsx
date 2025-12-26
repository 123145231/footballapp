import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { Colors } from '@/src/constants/Colors';
import { getFixtureDetail, getFixtureLineup } from '@/src/services/APIs/API';
import { FormationView } from '@/src/components/FormationView';
import { Header } from '@/src/components/Header';
import { PlayerStats, TeamTabs } from '@/src/components/PlayerStats';
import { FixtureDetailResponse, LineupResponse, Player } from '@/src/interfaces/Fixtures';



// Các nhóm thống kê chính
const statGroupTranslations: Record<string, string> = {
  'Attack': 'Tấn công',
  'Defending': 'Phòng thủ',
  'Duels': 'Đối đầu',
  'Goalkeeping': 'Thủ môn',
  'Match overview': 'Tổng quan trận đấu',
  'Passes': 'Đường chuyền',
  'Shots': 'Dứt điểm'
};

// Các mục thống kê chi tiết
const statItemTranslations: Record<string, string> = {
  // Tấn công
  'Big chances missed': 'Cơ hội ngon bỏ lỡ',
  'Fouled in final third': 'Bị phạm lỗi ở 1/3 cuối sân',
  'Offsides': 'Việt vị',
  'Through balls': 'Đường chuyền xuyên tuyến',
  'Touches in penalty area': 'Chạm bóng trong vùng cấm',

  // Phòng thủ
  'Clearances': 'Giải vây',
  'Interceptions': 'Cắt bóng',
  'Recoveries': 'Thu hồi bóng',
  'Tackles won': 'Tắc bóng thành công',
  'Total tackles': 'Tổng số tắc bóng',

  // Đối đầu
  'Aerial duels': 'Đối đầu trên không',
  'Dispossessed': 'Bị mất bóng',
  'Dribbles': 'Đi bóng',
  'Duels': 'Tranh chấp',
  'Ground duels': 'Đối đầu mặt đất',

  // Thủ môn
  'Big saves': 'Cứu thua xuất sắc',
  'Goal kicks': 'Đá phát bóng',
  'Goals prevented': 'Ngăn chặn bàn thua',
  'High claims': 'Bắt bóng cao',
  'Punches': 'Đấm bóng',
  'Total saves': 'Tổng số cứu thua',

  // Tổng quan trận đấu
  'Ball possession': 'Kiểm soát bóng',
  'Big chances': 'Cơ hội ngon',
  'Corner kicks': 'Phạt góc',
  'Expected goals': 'Bàn thắng kỳ vọng (xG)',
  'Fouls': 'Phạm lỗi',
  'Free kicks': 'Đá phạt',
  'Goalkeeper saves': 'Cứu thua',
  'Passes': 'Đường chuyền',
  'Red cards': 'Thẻ đỏ',
  'Tackles': 'Tắc bóng',
  'Total shots': 'Tổng số cú sút',
  'Yellow cards': 'Thẻ vàng',

  // Đường chuyền
  'Accurate passes': 'Đường chuyền chính xác',
  'Crosses': 'Đường tạt bóng',
  'Final third entries': 'Vào khu vực 1/3 cuối sân',
  'Final third phase': 'Pha bóng ở 1/3 cuối sân',
  'Long balls': 'Chuyền dài',
  'Throw-ins': 'Ném biên',

  // Dứt điểm
  'Blocked shots': 'Cú sút bị chặn',
  'Hit woodwork': 'Trúng xà ngang/cột dọc',
  'Shots inside box': 'Sút trong vùng cấm',
  'Shots off target': 'Sút ra ngoài',
  'Shots on target': 'Sút trúng đích',
  'Shots outside box': 'Sút ngoài vùng cấm',
};

const FixtureDetail = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fixtureDetail, setFixtureDetail] = useState<FixtureDetailResponse | null>(null);
  const [lineup, setLineup] = useState<LineupResponse | null>(null);
  const [isLineupLoading, setIsLineupLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'stats' | 'formations'>('stats');
  const [activePeriod, setActivePeriod] = useState<'1ST' | '2ND' | 'ALL'>('ALL');
  const [activePlayers, setActivePlayers] = useState<'home' | 'away'>('home');

  useEffect(() => {
    const fetchFixtureDetail = async () => {
      try {
        setLoading(true);
        const response = await getFixtureDetail(Number(id));
        if (response.success) {
          setFixtureDetail(response);
        } else {
          setError(response.message || 'Failed to load fixture details');
        }
      } catch (err: any) {
        setError(err.message || 'An error occurred');
      } finally {
        setLoading(false);

         try {
          setIsLineupLoading(true);
          const response = await getFixtureLineup(Number(id));
          if (response.success) {
            setLineup(response);
          } else {
            setError(response.message || 'Failed to load lineup data');
          }
        } catch (err: any) {
          setError(err.message || 'An error occurred');
        } finally {
          setIsLineupLoading(false);
        }
      }
    };

    fetchFixtureDetail();
  }, [id]);

  // Thêm hàm này vào component của bạn
const translateStage = (stage: string): string => {
    const stageTranslations: Record<string, string> = {
      'REGULAR_SEASON': 'Vòng',
      'GROUP_STAGE': 'Vòng bảng',
      'ROUND_OF_16': 'Vòng 1/8',
      'QUARTER_FINALS': 'Tứ kết',
      'SEMI_FINALS': 'Bán kết',
      'FINAL': 'Chung kết',
      'PLAY_OFF_ROUND': 'Vòng play-off',
      'QUALIFICATION': 'Vòng loại',
      'PRELIMINARY_ROUND': 'Vòng sơ loại',
      '3RD_PLACE': 'Tranh hạng 3',

    };

    return stageTranslations[stage] || stage || 'Chưa xác định';
  };

  const formatDate = (utcDate: string) => {
    const date = new Date(utcDate);
    return date.toLocaleDateString('vi-VN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  const renderFormations = () => {
    if (isLineupLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Đang tải sơ đồ đội hình...</Text>
        </View>
      );
    }

    if (!lineup?.data?.home_lineup || !lineup?.data?.away_lineup || !fixtureDetail?.data?.fixture) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Chưa có sơ đồ đội hình</Text>
        </View>
      );
    }

    const { home_lineup, away_lineup } = lineup.data;
    const { fixture } = fixtureDetail.data;

    // Tạo mảng cầu thủ với màu sắc khác nhau cho mỗi đội và xử lý null
    const allPlayers = [
      ...Object.values(home_lineup.startXI || {}).map(player => ({
        ...player,
        position: player?.position || 'Unknown',
        teamColor: Colors.primary,
        name: player?.name || 'Unknown Player',
        id: player?.id || Math.random(),
        shirt_number: player?.shirt_number || 0,
        teamType: 'home'
      })),
      ...Object.values(away_lineup.startXI || {}).map(player => ({
        ...player,
        position: player?.position || 'Unknown',
        teamColor: '#2196F3',
        name: player?.name || 'Unknown Player',
        id: player?.id || Math.random(),
        shirt_number: player?.shirt_number || 0,
        teamType: 'away'
      }))
    ];

    return (
      <View style={styles.formationsContainer}>
        <Text style={styles.formationTitle}>
          {fixture.homeTeam?.name || 'Home Team'} ({home_lineup?.formation || '?'}) vs {fixture.awayTeam?.name || 'Away Team'} ({away_lineup?.formation || '?'})
        </Text>
        <View style={styles.pitchWrapper}>
          <FormationView
            players={allPlayers as any}
            formation={home_lineup?.formation || '4-4-2'}
            isHome={true}
          />
        </View>

        {/* Tab cho 2 đội - sử dụng component TeamTabs */}
        <TeamTabs
          activeTeam={activePlayers}
          setActiveTeam={setActivePlayers}
          homeTeamCrest={fixture.homeTeam?.crest || undefined}
          awayTeamCrest={fixture.awayTeam?.crest || undefined}
          homeTeamName={fixture.homeTeam?.name}
          awayTeamName={fixture.awayTeam?.name}
        />

        {/* Hiển thị danh sách cầu thủ theo đội được chọn - sử dụng component PlayerStats */}
        <PlayerStats
          homeLineup={home_lineup}
          awayLineup={away_lineup}
          activeTeam={activePlayers}
          homeTeamCrest={fixture.homeTeam?.crest || undefined}
          awayTeamCrest={fixture.awayTeam?.crest || undefined}
          homeTeamName={fixture.homeTeam?.name}
          awayTeamName={fixture.awayTeam?.name}
        />
      </View>
    );
  };

  const renderStats = () => {
    if (!fixtureDetail?.data?.statistics) return null;

    const allStats = fixtureDetail.data.statistics.find(stat => stat.period === activePeriod);
    if (!allStats?.groups) {
      return (
        <View style={styles.statsContainer}>
          <View style={styles.periodSelector}>
            <TouchableOpacity
              style={[styles.periodButton, activePeriod === '1ST' && styles.activePeriodButton]}
              onPress={() => setActivePeriod('1ST')}
            >
              <Text style={[styles.periodButtonText, activePeriod === '1ST' && styles.activePeriodButtonText]}>
                Hiệp 1
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.periodButton, activePeriod === '2ND' && styles.activePeriodButton]}
              onPress={() => setActivePeriod('2ND')}
            >
              <Text style={[styles.periodButtonText, activePeriod === '2ND' && styles.activePeriodButtonText]}>
                Hiệp 2
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.periodButton, activePeriod === 'ALL' && styles.activePeriodButton]}
              onPress={() => setActivePeriod('ALL')}
            >
              <Text style={[styles.periodButtonText, activePeriod === 'ALL' && styles.activePeriodButtonText]}>
                Cả trận
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.noStatsContainer}>
            <Text style={styles.noStatsText}>Không có thống kê cho giai đoạn này</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.statsContainer}>
        <View style={styles.periodSelector}>
          <TouchableOpacity
            style={[styles.periodButton, activePeriod === '1ST' && styles.activePeriodButton]}
            onPress={() => setActivePeriod('1ST')}
          >
            <Text style={[styles.periodButtonText, activePeriod === '1ST' && styles.activePeriodButtonText]}>
              Hiệp 1
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.periodButton, activePeriod === '2ND' && styles.activePeriodButton]}
            onPress={() => setActivePeriod('2ND')}
          >
            <Text style={[styles.periodButtonText, activePeriod === '2ND' && styles.activePeriodButtonText]}>
              Hiệp 2
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.periodButton, activePeriod === 'ALL' && styles.activePeriodButton]}
            onPress={() => setActivePeriod('ALL')}
          >
            <Text style={[styles.periodButtonText, activePeriod === 'ALL' && styles.activePeriodButtonText]}>
              Cả trận
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.statsContent}>
          {allStats.groups.map((group, groupIndex) => (
            <View key={groupIndex} style={styles.statGroup}>
              <Text style={styles.groupTitle}>
                {statGroupTranslations[group.groupName] || group.groupName}
              </Text>
              {group.statisticsItems.map((item, itemIndex) => (
                <StatRow
                  key={itemIndex}
                  label={statItemTranslations[item.name] || item.name}
                  leftValue={item.home}
                  rightValue={item.away}
                  leftPercent={item.homeTotal ? (item.homeValue / item.homeTotal) * 100 : 50}
                  rightPercent={item.awayTotal ? (item.awayValue / item.awayTotal) * 100 : 50}
                  compareCode={item.compareCode}
                />
              ))}
            </View>
          ))}
        </ScrollView>
      </View>
    );
  };

  interface StatRowProps {
    label: string;
    leftValue: string;
    rightValue: string;
    leftPercent: number;
    rightPercent: number;
    compareCode: number;
  }

  const StatRow = ({ label, leftValue, rightValue, leftPercent, rightPercent, compareCode }: StatRowProps) => {
    // Tính toán tỷ lệ phần trăm dựa trên giá trị của hai đội
    // Đảm bảo leftValue và rightValue là giá trị hợp lệ để tránh lỗi khi phân tích cú pháp
    const leftNum = !isNaN(parseFloat(leftValue)) ? parseFloat(leftValue) : 0;
    const rightNum = !isNaN(parseFloat(rightValue)) ? parseFloat(rightValue) : 0;
    const total = leftNum + rightNum;

    let homePercentage = 50;
    let awayPercentage = 50;

    if (total > 0) {
      homePercentage = (leftNum / total) * 100;
      awayPercentage = (rightNum / total) * 100;
    }

    // Màu sắc cho từng đội
    const homeColor = '#22C55E'; // Xanh lá cho đội nhà
    const awayColor = '#06B6D4'; // Xanh dương cho đội khách

    return (
      <View style={styles.statRow}>
        <Text style={[styles.statValue, { color: compareCode === 1 ? homeColor : '#333333' }]}>
          {leftValue}
        </Text>
        <View style={styles.statMiddle}>
          <Text style={styles.statLabel}>{label}</Text>
          <View style={styles.progressContainer}>
            <View style={[styles.progressLeft, { width: `${homePercentage}%`, backgroundColor: homeColor }]} />
            <View style={[styles.progressRight, { width: `${awayPercentage}%`, backgroundColor: awayColor }]} />
          </View>
        </View>
        <Text style={[styles.statValue, { color: compareCode === 2 ? awayColor : '#333333' }]}>
          {rightValue}
        </Text>
      </View>
    );
  };

  const handleGoBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (error || !fixtureDetail) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error || 'No data available'}</Text>
      </View>
    );
  }

  if (!fixtureDetail?.data?.fixture) {
    return (
      <View style={styles.container}>
        <Header title="Chi tiết trận đấu" showBack />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Không có dữ liệu trận đấu</Text>
        </View>
      </View>
    );
  }

  const { fixture } = fixtureDetail.data;

  return (
    <View style={styles.container}>
      <Header title="Chi tiết trận đấu" showBack onBackPress={handleGoBack} />
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Image
            source={{ uri: fixture.competition?.emblem }}
            style={styles.competitionLogo}
            defaultSource={require('@/src/assets/images/logo_ball.png')}
          />
          <Text style={styles.competitionName}>{fixture.competition?.name || 'Unknown Competition'}</Text>
          <Text style={styles.matchDate}>{formatDate(fixture.utcDate)}</Text>
          <Text style={styles.stageText}>{translateStage(fixture.stage) || 'Stage'}</Text>
        </View>

        <View style={styles.scoreboardContainer}><Text></Text><TouchableOpacity
          style={styles.teamContainer}
          onPress={() => fixture.homeTeam?.id && router.push(`/team/${fixture.homeTeam.id}`)}
        >
          <Image
            source={{ uri: fixture.homeTeam?.crest || undefined }}
            style={styles.teamLogo}
            defaultSource={require('@/src/assets/images/default-crest.png')}
          />
          <Text style={styles.teamName}>{fixture.homeTeam?.name || 'Home Team'}</Text>
          <Text style={styles.teamShortName}>{fixture.homeTeam?.short_name || '-'}</Text>
        </TouchableOpacity>

        <View style={styles.scoreContainer}>
          <Text style={styles.score}>
            {fixture.score?.fullTime?.home ?? '-'} - {fixture.score?.fullTime?.away ?? '-'}
          </Text>
          <Text style={styles.matchStatus}>Kết thúc</Text>
          {fixture.score?.halfTime?.home != null && fixture.score?.halfTime?.away != null && (
            <Text style={styles.halfTimeScore}>
              (HT: {fixture.score.halfTime.home} - {fixture.score.halfTime.away})
            </Text>
          )}
          {fixture.score?.extraTime?.home != null && fixture.score?.extraTime?.away != null && (
            <Text style={styles.extraTimeScore}>
              (ET: {fixture.score.extraTime.home} - {fixture.score.extraTime.away})
            </Text>
          )}
          {fixture.score?.penalties?.home != null && fixture.score?.penalties?.away != null && (
            <Text style={styles.penaltiesScore}>
              (Pen: {fixture.score.penalties.home} - {fixture.score.penalties.away})
            </Text>
          )}
        </View><TouchableOpacity
          style={styles.teamContainer}
          onPress={() => fixture.awayTeam?.id && router.push(`/team/${fixture.awayTeam.id}`)}
        >
          <Image
            source={{ uri: fixture.awayTeam?.crest || undefined }}
            style={styles.teamLogo}
            defaultSource={require('@/src/assets/images/default-crest.png')}
          />
          <Text style={styles.teamName}>{fixture.awayTeam?.name || 'Away Team'}</Text>
          <Text style={styles.teamShortName}>{fixture.awayTeam?.short_name || '-'}</Text>
        </TouchableOpacity>
        </View>

        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'stats' && styles.activeTab]}
            onPress={() => setActiveTab('stats')}
            activeOpacity={1}
          >
            <Text style={[styles.tabText, activeTab === 'stats' && styles.activeTabText]}>
              Thống kê
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'formations' && styles.activeTab]}
            onPress={() => setActiveTab('formations')}
            activeOpacity={1}
          >
            <Text style={[styles.tabText, activeTab === 'formations' && styles.activeTabText]}>
              Sơ đồ
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'stats' ? renderStats() : renderFormations()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
  },
  header: {
    alignItems: 'center',
    padding: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  competitionLogo: {
    width: 40,
    height: 40,
    marginBottom: 8,
  },
  competitionName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  matchDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  stageText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '500',
  },
  scoreboardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    marginTop: 10,
    marginHorizontal: 10,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  teamContainer: {
    flex: 1,
    alignItems: 'center',
  },
  teamLogo: {
    width: 60,
    height: 60,
    marginBottom: 8,
  },
  teamName: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 4,
  },
  teamShortName: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  scoreContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  score: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  matchStatus: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  halfTimeScore: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  extraTimeScore: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  penaltiesScore: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: 16,
    color: '#666',
  },
  activeTabText: {
    color: Colors.primary,
  },
  formationsContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  formationTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginVertical: 10,
    color: '#333',
    textAlign: 'center',
  },
  pitchWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 20,
  },
  statsContainer: {
    flex: 1,
    backgroundColor: '#F8F0F0',
    width: '100%',
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 4,
    marginHorizontal: 5,
  },
  activePeriodButton: {
    backgroundColor: Colors.primary,
  },
  periodButtonText: {
    fontSize: 14,
    color: '#666',
  },
  activePeriodButtonText: {
    color: 'white',
    fontWeight: '500',
  },
  statsContent: {
    padding: 20,
  },
  statGroup: {
    marginBottom: 20,
  },
  groupTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  statValue: {
    width: 50,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  statMiddle: {
    flex: 1,
    marginHorizontal: 10,
  },
  statLabel: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
  },
  progressContainer: {
    height: 8,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressLeft: {
    height: '100%',
  },
  progressRight: {
    height: '100%',
  },
  playerStatsContainer: {
    backgroundColor: 'white',
    padding: 15,
    marginTop: 10,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  playerStatsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  playerStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  playerStatItem: {
    width: '48%',
    marginBottom: 10,
    padding: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 6,
  },
  playerStatLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  playerStatValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  playerStatsSection: {
    padding: 15,
    backgroundColor: '#f8f9fa',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  playerCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 15,
    padding: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  playerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  playerNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginRight: 10,
  },
  playerName: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  playerPosition: {
    fontSize: 14,
    color: '#666',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  noStatsText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 10,
  },
  noStatsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    marginTop: 20,
  },
  teamTabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginTop: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  teamTab: {
    flex: 1,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTeamTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  teamTabLogo: {
    width: 24,
    height: 24,
    marginRight: 8,
  },
  teamTabText: {
    fontSize: 14,
    color: '#666',
  },
  activeTeamTabText: {
    color: Colors.primary,
    fontWeight: '500',
  },
});

export default FixtureDetail;
