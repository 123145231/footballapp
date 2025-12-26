import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { getFixtures } from "@/src/services/APIs/API";
import MatchResultCard from "@/src/components/MatchResultCard";
interface Team {
  id: number;
  name: string;
  crest: string | null;
  shortName?: string;
}

interface Fixture {
  id: number;
  competition: { name: string; emblem?: string };
  utcDate: string;
  status: string;
  homeTeam: Team;
  awayTeam: Team;
  score: {
    fullTime: { home: number | null; away: number | null };
    halfTime?: { home: number | null; away: number | null };
    extraTime?: { home: number | null; away: number | null };
    penalties?: { home: number | null; away: number | null };
  };
}

const MatchResult = () => {
  const [matches, setMatches] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getFixtures({});
        if (response && response.success) {
          const finishedMatches = response.data.fixtures.filter(
            (f: Fixture) => f.status === "FINISHED" || f.status === "FT"
          );
          setMatches(finishedMatches);
        } else {
          setError(response.message || "Không thể tải dữ liệu.");
        }
      } catch (err: any) {
        setError(err.message || "Lỗi khi tải dữ liệu.");
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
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
        Không có kết quả trận đấu nào.
      </Text>
    );
  }

  return (
    <FlatList
      data={matches}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => (
        <MatchResultCard
          fixture={item}
        />
      )}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 10 }}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    margin: 10,
    padding: 15,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  competitionLogo: {
    width: 32,
    height: 32,
    resizeMode: "contain",
  },
  matchStatus: {
    fontSize: 12,
    color: "black",
    fontWeight: "bold",
  },
  scoreboardContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  teamContainer: {
    alignItems: "center",
    width: 90,
  },
  teamLogo: {
    width: 32,
    height: 32,
    marginBottom: 4,
    resizeMode: "contain",
  },
  teamName: {
    fontSize: 14,
    textAlign: "center",
  },
  teamShortName: {
    fontSize: 12,
    textAlign: "center",
    color: "#888",
  },
  scoreContainer: {
    alignItems: "center",
  },
  score: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#222",
  },
  halfTimeScore: {
    fontSize: 12,
    color: "#888",
  },
  extraTimeScore: {
    fontSize: 12,
    color: "#888",
  },
  penaltiesScore: {
    fontSize: 12,
    color: "#888",
  },
  separator: {
    width: 10,
  },
});

export default MatchResult;
