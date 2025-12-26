import React, { useEffect, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Text,
} from "react-native";
import { getFixtures } from "@/src/services/APIs/API";
import MatchResultCard from "@/src/components/MatchResultCard";
import { Header } from "@/src/components/Header";

interface Team {
  id: number;
  name: string;
  crest: string | null;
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
  };
}

const MatchResultsScreen: React.FC = () => {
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
    return (
      <View style={styles.container}>
        <Header title="Kết quả trận đấu" showBack />
        <ActivityIndicator style={styles.centered} />
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.container}>
        <Header title="Kết quả trận đấu" showBack />
        <Text style={[styles.centered, styles.errorText]}>{error}</Text>
      </View>
    );
  }
  if (matches.length === 0) {
    return (
      <View style={styles.container}>
        <Header title="Kết quả trận đấu" showBack />
        <Text style={styles.centered}>Không có kết quả trận đấu nào.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title="Kết quả trận đấu" showBack />
      <FlatList
        data={matches}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <MatchResultCard fixture={item} />}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "#f4f4f4",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    textAlign: "center",
  },
  errorText: {
    color: "red",
  },
  separator: {
    height: 12,
  },
});

export default MatchResultsScreen;
