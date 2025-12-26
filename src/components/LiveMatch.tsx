import React, { useEffect, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Text,
  Image,
} from "react-native";
import { getFixturesLive } from "@/src/services/APIs/API";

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
  const isLive = fixture.match_time.status === "live";
  return (
    <View style={styles.matchCard}>
      <View style={styles.headerRow}>
        <View style={styles.competitionInfo}>
          <Image
            source={{ uri: fixture.tournament.logo }}
            style={styles.competitionLogo}
            defaultSource={require("@/src/assets/images/logo_ball.png")}
          />
          <Text
            style={styles.competitionName}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {fixture.tournament.name}
          </Text>
        </View>
        {isLive && (
          <Text style={styles.liveTime}>
            {fixture.match_time.current_time || fixture.match_time.time}
          </Text>
        )}
      </View>
      <View style={styles.scoreboardContainer}>
        <View style={styles.teamContainer}>
          <Image
            source={{ uri: fixture.teams.home.logo || undefined }}
            style={styles.teamLogo}
            defaultSource={require("@/src/assets/images/logo_ball.png")}
          />
          <Text style={styles.teamName}>{fixture.teams.home.short_name}</Text>
          {fixture.teams.home.red_cards > 0 && (
            <View style={styles.redCard}>
              <Text style={styles.redCardText}>
                {fixture.teams.home.red_cards}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.scoreContainer}>
          <Text style={styles.score}>
            {fixture.score.home} - {fixture.score.away}
          </Text>
        </View>
        <View style={styles.teamContainer}>
          <Image
            source={{ uri: fixture.teams.away.logo || undefined }}
            style={styles.teamLogo}
            defaultSource={require("@/src/assets/images/logo_ball.png")}
          />
          <Text style={styles.teamName}>{fixture.teams.away.short_name}</Text>
          {fixture.teams.away.red_cards > 0 && (
            <View style={styles.redCard}>
              <Text style={styles.redCardText}>
                {fixture.teams.away.red_cards}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const LiveMatch = () => {
  const [matches, setMatches] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLiveMatches = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getFixturesLive();
        if (response && response.success) {
          const liveMatches = response.data.live || [];
          setMatches(liveMatches);
        } else {
          setError(response.message || "Không thể tải dữ liệu.");
        }
      } catch (err: any) {
        setError(err.message || "Lỗi khi tải dữ liệu.");
      } finally {
        setLoading(false);
      }
    };

    fetchLiveMatches();
    const interval = setInterval(fetchLiveMatches, 60000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <ActivityIndicator style={{ margin: 20 }} />;
  }

  if (error) {
    return (
      <Text style={{ color: "red", textAlign: "center", margin: 20 }}>
        {error}
      </Text>
    );
  }

  if (matches.length === 0) {
    return (
      <Text style={{ textAlign: "center", margin: 20 }}>
        Không có trận đấu nào đang diễn ra.
      </Text>
    );
  }

  return (
    <FlatList
      data={matches}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <MatchCard fixture={item} />}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 10 }}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
};

const styles = StyleSheet.create({
  separator: {
    width: 12,
  },
  matchCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginVertical: 8,
    marginHorizontal: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    width: 320,
    height: 150,
    alignSelf: "flex-start",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  competitionInfo: {
    flexDirection: "row",
    alignItems: "center",
    maxWidth: 200,
    flexShrink: 1,
    flex: 1,
  },
  competitionLogo: {
    width: 28,
    height: 28,
    resizeMode: "contain",
    marginRight: 6,
  },
  competitionName: {
    fontSize: 13,
    color: "#222",
    fontWeight: "bold",
    flexShrink: 1,
    flexWrap: "wrap",
    lineHeight: 16,
    maxWidth: 150,
  },
  liveTime: {
    color: "#16a34a",
    fontWeight: "bold",
    fontSize: 15,
    alignSelf: "flex-start",
    marginLeft: 8,
  },
  scoreboardContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
  },
  teamContainer: {
    alignItems: "center",
    flex: 1,
    paddingHorizontal: 5,
  },
  teamLogo: {
    width: 36,
    height: 36,
    marginBottom: 5,
    resizeMode: "contain",
  },
  teamName: {
    fontSize: 13,
    textAlign: "center",
    color: "#444",
    fontWeight: "500",
  },
  redCard: {
    backgroundColor: "red",
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
    marginTop: 2,
  },
  redCardText: {
    color: "#fff",
    fontSize: 10,
  },
  scoreContainer: {
    alignItems: "center",
    paddingHorizontal: 10,
  },
  score: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111",
  },
});

export default LiveMatch;
