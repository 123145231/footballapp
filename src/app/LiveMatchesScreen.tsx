import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { getFixturesLive } from '@/src/services/APIs/API';
import { Colors } from '@/src/constants/Colors';
import { Header } from '@/src/components/Header';

interface Team {
  id: string;
  name: string;
  short_name: string;
  logo: string;
  red_cards: number;
}

export interface Fixture {
  id: string;
  key_sync: string;
  match_time: {
    timestamp: number;
    date: string;
    time: string;
    status: string;
    current_time: string | null;
  };
  teams: {
    home: Team;
    away: Team;
  };
  score: {
    home: number;
    away: number;
    winner: string | null;
  };
  tournament: {
    id: string;
    name: string;
    logo: string;
    priority: number;
  };
}

const LiveMatchesScreen = () => {
  const [matches, setMatches] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLiveMatches = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getFixturesLive();
        console.log('API Response:', response); // Debug log
        if (response && response.success) {
          const liveMatches = response.data.live || [];
          setMatches(liveMatches);
        } else {
          setError(response?.message || 'Không thể tải dữ liệu.');
        }
      } catch (err: any) {
        console.error('API Error:', err); // Debug log
        setError(err?.message || 'Lỗi khi tải dữ liệu.');
      } finally {
        setLoading(false);
      }
    };

    fetchLiveMatches();
    const interval = setInterval(fetchLiveMatches, 60000);
    return () => clearInterval(interval);
  }, []);

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      );
    }

    if (matches.length === 0) {
      return (
        <View style={styles.centered}>
          <Text style={styles.noMatchesText}>
            Không có trận đấu nào đang diễn ra.
          </Text>
        </View>
      );
    }

    return (
      <FlatList
        data={matches}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.matchCard}>
            <View style={styles.tournamentHeader}>
              <Text style={styles.tournamentName}>{item.tournament.name}</Text>
            </View>

            <View style={styles.matchInfo}>
              <View style={styles.teamInfo}>
                <Text style={styles.teamName}>{item.teams.home.short_name}</Text>
                {item.teams.home.red_cards > 0 && (
                  <View style={styles.redCard}>
                    <Text style={styles.redCardText}>{item.teams.home.red_cards}</Text>
                  </View>
                )}
              </View>

              <View style={styles.scoreContainer}>
                <Text style={styles.score}>
                  {item.score.home} - {item.score.away}
                </Text>
                <Text style={[
                  styles.matchTime,
                  item.match_time.status === 'live' && styles.liveTime
                ]}>
                  {item.match_time.current_time || item.match_time.time}
                </Text>
              </View>

              <View style={styles.teamInfo}>
                <Text style={styles.teamName}>{item.teams.away.short_name}</Text>
                {item.teams.away.red_cards > 0 && (
                  <View style={styles.redCard}>
                    <Text style={styles.redCardText}>{item.teams.away.red_cards}</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    );
  };

  return (
    <View style={styles.container}>
      <Header title="Trận đấu trực tiếp" showBack />
      {renderContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f4',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    fontSize: 16,
  },
  noMatchesText: {
    color: '#666',
    textAlign: 'center',
    fontSize: 16,
  },
  separator: {
    height: 12,
  },
  matchCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tournamentHeader: {
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 8,
  },
  tournamentName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  matchInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  teamInfo: {
    flex: 1,
    alignItems: 'center',
  },
  teamName: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  scoreContainer: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  score: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  matchTime: {
    fontSize: 12,
    color: '#666',
  },
  liveTime: {
    color: 'red',
    fontWeight: 'bold',
  },
  redCard: {
    backgroundColor: 'red',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  redCardText: {
    color: '#fff',
    fontSize: 10,
  },
});

export default LiveMatchesScreen;
