import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Image, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, Stack, router } from 'expo-router';
import { api } from '@/src/services/APIs/API';
import { Competition, Area, Season } from '@/src/interfaces/Competitions';
import { Colors } from '@/src/constants/Colors';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Header } from '@/src/components/Header';

interface CompetitionDetailApiResponse {
  success: boolean;
  message: string | null;
  data: Competition;
}

const CompetitionDetailScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [competition, setCompetition] = useState<Competition | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      if (!id) {
        setError('Không tìm thấy ID giải đấu.');
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const response = await api<CompetitionDetailApiResponse>(`competitions/${id}`, undefined, 'get');
        if (response && response.success) {
          setCompetition(response.data);
        } else {
          setError(response.message || 'Không thể tải chi tiết giải đấu.');
        }
      } catch (err: any) {
        console.error(`Fetch Competition Detail Error (id ${id}):`, err);
        setError(err.message || 'Lỗi khi tải dữ liệu.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);

  if (loading) {
    return <ActivityIndicator style={styles.centered} size="large" color={Colors.primary} />;
  }

  if (error) {
    return <Text style={[styles.centered, styles.errorText]}>{error}</Text>;
  }

  if (!competition) {
    return <Text style={styles.centered}>Không tìm thấy dữ liệu giải đấu.</Text>;
  }


  return (
    <View style={styles.container}>
      <Header title="Chi tiết giải đấu" showBack />
      <ScrollView style={styles.content}>
        <View style={styles.headerContainer}>
          <Image source={{ uri: competition.emblem }} style={styles.emblem} />
          <Text style={styles.competitionName}>{competition.name}</Text>
          <Text style={styles.competitionCode}>({competition.code}) - {competition.type}</Text>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Thông tin Khu vực</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tên:</Text>
            <Text style={styles.infoValue}>{competition.area.name}</Text>
          </View>
          {competition.area.code && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Mã:</Text>
              <Text style={styles.infoValue}>{competition.area.code}</Text>
            </View>
          )}
        </View>

        {competition.currentSeason && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Mùa giải hiện tại</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Bắt đầu:</Text>
              <Text style={styles.infoValue}>{new Date(competition.currentSeason.start).toLocaleDateString()}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Kết thúc:</Text>
              <Text style={styles.infoValue}>{new Date(competition.currentSeason.end).toLocaleDateString()}</Text>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={styles.fixturesButton}
          onPress={() => router.push(`/Fixtures?competitionId=${competition.id}&competitionName=${encodeURIComponent(competition.name)}`)}
        >
          <Text style={styles.fixturesButtonText}>Xem danh sách trận đấu</Text>
          <FontAwesome name="chevron-right" size={16} color="white" style={styles.fixturesButtonIcon} />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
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
  headerContainer: {
    backgroundColor: 'white',
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 15,
  },
  emblem: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
    marginBottom: 10,
  },
  competitionName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 5,
  },
  competitionCode: {
    fontSize: 14,
    color: '#666',
  },
  sectionContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 15,
    marginHorizontal: 15,
    marginBottom: 15,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: Colors.primary,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 5,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#555',
    width: 80,
  },
  infoValue: {
    fontSize: 15,
    color: '#333',
    flex: 1,
  },
  flag: {
    width: 24,
    height: 16,
    marginLeft: 10,
    borderWidth: 1,
    borderColor: '#ddd'
  },

  fixturesButton: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    marginHorizontal: 15,
    borderRadius: 8,
    marginTop: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
  },
  fixturesButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  fixturesButtonIcon: {
    marginLeft: 10,
  }
});

export default CompetitionDetailScreen;
