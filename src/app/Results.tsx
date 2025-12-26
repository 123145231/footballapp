import React, { useEffect, useLayoutEffect, useState } from 'react';
import { View, StyleSheet, FlatList, Text, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { Header } from '@/src/components/Header';
import MatchResultCard from '@/src/components/MatchResultCard';
import { getFixtures } from '@/src/services/APIs/API';
import { Fixture } from './LiveMatchesScreen';

const ResultsScreen = () => {
  const { competitionName } = useLocalSearchParams<{ competitionName?: string }>();
  const [matches, setMatches] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);
  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getFixtures({});
        if (response && response.success) {
          const finishedMatches = response.data.fixtures.filter(
            (f: any) => f.status === 'FINISHED' || f.status === 'FT'
          );
          setMatches(finishedMatches);
        } else {
          setError(response.message || 'Không thể tải dữ liệu.');
        }
      } catch (err: any) {
        setError(err.message || 'Lỗi khi tải dữ liệu.');
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  const title = competitionName ? `Kết quả: ${competitionName}` : 'Kết quả trận đấu';

  if (loading) {
    return (
      <View style={styles.container}>
        <Header title={title} showBack />
        <ActivityIndicator style={{ margin: 20 }} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Header title={title} showBack />
        <Text style={[styles.text, styles.errorText]}>{error}</Text>
      </View>
    );
  }

  if (matches.length === 0) {
    return (
      <View style={styles.container}>
        <Header title={title} showBack />
        <Text style={styles.text}>Không có kết quả trận đấu nào.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title={title} showBack />
      <FlatList
        data={matches}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <MatchResultCard
            fixture={item}
          />
        )}
        horizontal={false} // Hiển thị theo chiều dọc
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer} // Áp dụng margin cho toàn bộ danh sách
        ItemSeparatorComponent={() => <View style={{ height: 15 }} />} // Khoảng cách giữa các phần tử
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  text: {
    textAlign: 'justify', // Căn đều lề 2 bên
    margin: 20,
  },
  errorText: {
    color: 'red',
  },
  listContainer: {
    paddingHorizontal: 25,
    paddingVertical: 10,
  },
});

export default ResultsScreen;
