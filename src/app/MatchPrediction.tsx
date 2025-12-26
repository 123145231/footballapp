import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors } from '@/src/constants/Colors';
import { getFixtureById, predictFixture } from '@/src/services/APIs/API';
import { Header } from '@/src/components/Header';
import { TouchableOpacity } from 'react-native';

interface PredictionResponse {
  success: boolean;
  prediction: {
    win_probability: {
      home: number;
      draw: number;
      away: number;
    };
    predicted_score: {
      home: number;
      away: number;
    };
    key_factors: string;
    confidence_level: number;
  };
  analysis_data: {
    head_to_head: {
      team1: TeamStats;
      team2: TeamStats;
    };
    upcoming_match: {
      date: string;
      home_team: string;
      away_team: string;
      competition: string;
    };
    home_team_recent: RecentMatch[];
    away_team_recent: RecentMatch[];
  };
}

interface TeamStats {
  id: string;
  name: string;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  total_matches: number;
}

interface RecentMatch {
  date: string;
  score: {
    home: number;
    away: number;
  };
  home_team: string;
  away_team: string;
  competition: string;
}

const MatchPrediction = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [fixture, setFixture] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch fixture details
        const fixtureResponse = await getFixtureById(Number(id));
        if (fixtureResponse?.success && fixtureResponse?.data?.fixture) {
          setFixture(fixtureResponse.data.fixture);
          // Get prediction for the fixture
          const predictionResponse = await predictFixture(Number(id), {});
          if (predictionResponse?.success && predictionResponse?.data) {
            setPrediction(predictionResponse.data);
          } else {
            setError(predictionResponse?.message || 'Không thể tải dự đoán trận đấu');
          }
        } else {
          setError(fixtureResponse?.message || 'Không thể tải thông tin trận đấu');
        }
      } catch (err: any) {
        setError(err?.message || 'Đã xảy ra lỗi');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);




  if (loading) {
    return (

      <View style={styles.container}>
        <Header title="Dự đoán trận đấu" showBack />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </View>
    );
  }

  if (error || !prediction || !fixture) {
    return (
      <View style={styles.container}>
        <Header title="Dự đoán trận đấu" showBack />

        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error || 'Không có dữ liệu'}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title="Dự đoán trận đấu" showBack />
      <ScrollView style={styles.content}>
        <View style={styles.matchInfo}>
          {fixture?.competition?.emblem && (
            <Image
              source={{ uri: fixture.competition.emblem }}
              style={styles.competitionLogo}
              defaultSource={require('@/src/assets/images/logo_ball.png')}
            />
          )}
          <Text style={styles.competitionName}>{fixture?.competition?.name || 'Giải đấu chưa xác định'}</Text>
          <Text style={styles.matchDate}>
            {new Date(fixture?.utcDate || Date.now()).toLocaleDateString('vi-VN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Text>
        </View><View style={styles.teamsContainer}>
          <TouchableOpacity
            style={styles.teamContainer}
            onPress={() => fixture?.homeTeam?.id && router.push(`/team/${fixture.homeTeam.id}`)}
          >
            <Image
              source={{ uri: fixture?.homeTeam?.crest }}
              style={styles.teamLogo}
              defaultSource={require('@/src/assets/images/default-crest.png')}
            />
            <Text style={styles.teamName}>{fixture?.homeTeam?.name || 'Đội chủ nhà'}</Text>
          </TouchableOpacity>

          <View style={styles.vsContainer}>
            <Text style={styles.vsText}>VS</Text>
          </View>

          <TouchableOpacity
            style={styles.teamContainer}
            onPress={() => fixture?.awayTeam?.id && router.push(`/team/${fixture.awayTeam.id}`)}
          >
            <Image
              source={{ uri: fixture?.awayTeam?.crest }}
              style={styles.teamLogo}
              defaultSource={require('@/src/assets/images/default-crest.png')}
            />
            <Text style={styles.teamName}>{fixture?.awayTeam?.name || 'Đội khách'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.predictionCard}>
          <Text style={styles.cardTitle}>Dự đoán tỷ số</Text>
          <View style={styles.scoreContainer}>
            <Text style={styles.predictedScore}>
              {prediction?.prediction?.predicted_score?.home ?? '?'} - {prediction?.prediction?.predicted_score?.away ?? '?'}
            </Text>
          </View>
        </View>

        <View style={styles.predictionCard}>
          <Text style={styles.cardTitle}>Tỷ lệ chiến thắng</Text>
          <View style={styles.probabilityContainer}>
            <View style={styles.probabilityItem}>
              <Text style={styles.probabilityLabel}>Chủ nhà</Text>
              <Text style={styles.probabilityValue}>{prediction?.prediction?.win_probability?.home ?? 0}%</Text>
            </View>
            <View style={styles.probabilityItem}>
              <Text style={styles.probabilityLabel}>Hòa</Text>
              <Text style={styles.probabilityValue}>{prediction?.prediction?.win_probability?.draw ?? 0}%</Text>
            </View>
            <View style={styles.probabilityItem}>
              <Text style={styles.probabilityLabel}>Khách</Text>
              <Text style={styles.probabilityValue}>{prediction?.prediction?.win_probability?.away ?? 0}%</Text>
            </View>
          </View>
        </View>

        <View style={styles.predictionCard}>
          <Text style={styles.cardTitle}>Phân tích trận đấu</Text>
          <View style={styles.analysisContainer}>
            <View style={styles.confidenceContainer}>
              <Text style={styles.confidenceLabel}>Độ tin cậy:</Text>
              <Text style={styles.confidenceValue}>{prediction?.prediction?.confidence_level ?? 0}%</Text>
            </View>
            <Text style={styles.keyFactors}>{prediction?.prediction?.key_factors || 'Chưa có phân tích'}</Text>
          </View>
        </View>

        <View style={styles.predictionCard}>
          <Text style={styles.cardTitle}>Thống kê đối đầu</Text>
          {prediction?.analysis_data?.head_to_head ? (
            <View style={styles.h2hContainer}>
              <View style={styles.h2hTeam}>
                <Text style={styles.h2hLabel}>{prediction.analysis_data.head_to_head.team1?.name || 'Đội 1'}</Text>
                <Text style={styles.h2hValue}>Thắng: {prediction.analysis_data.head_to_head.team1?.wins ?? 0}</Text>
                <Text style={styles.h2hValue}>Hòa: {prediction.analysis_data.head_to_head.team1?.draws ?? 0}</Text>
                <Text style={styles.h2hValue}>Thua: {prediction.analysis_data.head_to_head.team1?.losses ?? 0}</Text>
              </View>
              <View style={styles.h2hTeam}>
                <Text style={styles.h2hLabel}>{prediction.analysis_data.head_to_head.team2?.name || 'Đội 2'}</Text>
                <Text style={styles.h2hValue}>Thắng: {prediction.analysis_data.head_to_head.team2?.wins ?? 0}</Text>
                <Text style={styles.h2hValue}>Hòa: {prediction.analysis_data.head_to_head.team2?.draws ?? 0}</Text>
                <Text style={styles.h2hValue}>Thua: {prediction.analysis_data.head_to_head.team2?.losses ?? 0}</Text>
              </View>
            </View>
          ) : (
            <Text style={styles.noStatsText}>Chưa có thống kê đối đầu</Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  content: {
    flex: 1,
    padding: 16,
  },
  matchInfo: {
    alignItems: 'center',
    marginBottom: 20,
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
  },
  teamsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 12,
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
  },
  vsContainer: {
    paddingHorizontal: 20,
  },
  vsText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
  },
  predictionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: Colors.primary,
  },
  scoreContainer: {
    alignItems: 'center',
  },
  predictedScore: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  probabilityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  probabilityItem: {
    flex: 1,
    alignItems: 'center',
  },
  probabilityLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  probabilityValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  analysisContainer: {
    padding: 8,
  },
  confidenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  confidenceLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  confidenceValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  keyFactors: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333',
  },
  h2hContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  h2hTeam: {
    flex: 1,
    padding: 8,
  },
  h2hLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  h2hValue: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  noStatsText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#666',
    textAlign: 'center',
  },
});

export default MatchPrediction;
