import React, { useEffect, useLayoutEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Image, TouchableOpacity } from 'react-native';
import { getFixturesLive } from '@/src/services/APIs/API';
import { Colors } from '@/src/constants/Colors';
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { router, useNavigation } from 'expo-router';
import { Header } from '@/src/components/Header';

interface Team {
  id: string;
  name: string;
  short_name: string;
  logo: string;
  red_cards: number;
}

interface Fixture {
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

const MatchCard = ({ fixture }: { fixture: Fixture }) => {
  const isLive = fixture.match_time.status === 'live';
  const isFinished = fixture.match_time.status === 'finished';

  return (
    <View style={[styles.matchCard, isFinished && styles.finishedCard]}>
      <View style={styles.tournamentHeader}>
        <Image
          source={{ uri: fixture.tournament.logo }}
          style={styles.tournamentLogo}
          defaultSource={require('@/src/assets/images/logo_ball.png')}
        />
        <Text style={styles.tournamentName}>{fixture.tournament.name}</Text>
      </View>

      <View style={styles.matchInfo}>
        <View style={styles.teamInfo}>
          <Image
            source={{ uri: fixture.teams.home.logo || undefined }}
            style={[styles.teamLogo, isFinished && fixture.score.winner === 'home' && styles.winnerTeam]}
            defaultSource={require('@/src/assets/images/logo_ball.png')}
          />
          <Text style={[styles.teamName, isFinished && fixture.score.winner === 'home' && styles.winnerText]}>
            {fixture.teams.home.short_name}
          </Text>
          {fixture.teams.home.red_cards > 0 && (
            <View style={styles.redCard}>
              <Text style={styles.redCardText}>{fixture.teams.home.red_cards}</Text>
            </View>
          )}
        </View>

        <View style={styles.scoreContainer}>
          <Text style={styles.score}>
            {fixture.score.home} - {fixture.score.away}
          </Text>
          <Text style={[
            styles.matchTime,
            isLive && styles.liveTime,
            isFinished && styles.finishedTime
          ]}>
            {isFinished ? 'KT' : fixture.match_time.current_time || fixture.match_time.time}
          </Text>
        </View>

        <View style={styles.teamInfo}>
          <Image
            source={{ uri: fixture.teams.away.logo || undefined }}
            style={[styles.teamLogo, isFinished && fixture.score.winner === 'away' && styles.winnerTeam]}
            defaultSource={require('@/src/assets/images/logo_ball.png')}
          />
          <Text style={[styles.teamName, isFinished && fixture.score.winner === 'away' && styles.winnerText]}>
            {fixture.teams.away.short_name}
          </Text>
          {fixture.teams.away.red_cards > 0 && (
            <View style={styles.redCard}>
              <Text style={styles.redCardText}>{fixture.teams.away.red_cards}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default function LiveFixturesScreen() {
  const [matches, setMatches] = useState<Fixture[]>([]);
  const [finishedMatches, setFinishedMatches] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<'live' | 'finished'>('live');
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  useEffect(() => {
    const fetchMatches = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getFixturesLive();
        if (response && response.success) {
          const liveMatches = response.data.live || [];
          const finished = response.data.finished || [];
          setMatches(liveMatches);
          setFinishedMatches(finished);
        } else {
        //   setError(response.message || "Không thể tải dữ liệu.");
        }
      } catch (err: any) {
        // setError(err.message || "Lỗi khi tải dữ liệu.");
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
    const interval = setInterval(fetchMatches, 60000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <Header title="Trận đấu trực tiếp" showBack />
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loading} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Header title="Trận đấu trực tiếp" showBack />
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  const displayMatches = selectedTab === 'live' ? matches : finishedMatches;

  return (
    <View style={styles.container} >
      <Header title="Trận đấu trực tiếp" showBack />

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'live' && styles.selectedTab]}
          onPress={() => setSelectedTab('live')}
        >
          <Text style={[styles.tabText, selectedTab === 'live' && styles.selectedTabText]}>
            Đang diễn ra ({matches.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'finished' && styles.selectedTab]}
          onPress={() => setSelectedTab('finished')}
        >
          <Text style={[styles.tabText, selectedTab === 'finished' && styles.selectedTabText]}>
            Đã kết thúc ({finishedMatches.length})
          </Text>
        </TouchableOpacity>
      </View>

      {displayMatches.length === 0 ? (
        <Text style={styles.noMatchesText}>
          {selectedTab === 'live'
            ? 'Không có trận đấu nào đang diễn ra.'
            : 'Không có trận đấu nào đã kết thúc.'}
        </Text>
      ) : (
        <FlatList
          data={displayMatches}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MatchCard fixture={item} />}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    textAlign: 'center',
    color: 'red',
    margin: 20,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
  },
  selectedTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: 14,
    color: '#666',
  },
  selectedTabText: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  listContent: {
    padding: 16,
  },
  separator: {
    height: 12,
  },
  noMatchesText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#666',
  },
  matchCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  finishedCard: {
    backgroundColor: '#f0f0f0',
  },
  tournamentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tournamentLogo: {
    width: 20,
    height: 20,
    marginRight: 8,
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
  teamLogo: {
    width: 40,
    height: 40,
    marginBottom: 8,
  },
  winnerTeam: {
    borderColor: 'gold',
    borderWidth: 2,
    borderRadius: 20,
  },
  teamName: {
    fontSize: 14,
    textAlign: 'center',
    color: '#333',
  },
  winnerText: {
    color: 'gold',
    fontWeight: 'bold',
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
  finishedTime: {
    color: '#666',
  },
  redCard: {
    backgroundColor: 'red',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  redCardText: {
    color: '#fff',
    fontSize: 10,
  },
});
