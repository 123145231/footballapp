import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { getCompetitionDetail } from '@/src/services/APIs/API'; // Import the API function
import { Competition } from '@/src/interfaces/Competitions'; // Import the Competition interface
import { router } from 'expo-router'; // Import router for navigation

interface CompetitionsProps {
  id: number;
}

const CompetitionRect: React.FC<CompetitionsProps> = ({ id }) => {
  const [competitionData, setCompetitionData] = useState<Competition | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCompetitionData = async () => {
      try {
        setLoading(true);
        const data = await getCompetitionDetail(id);

        if (data.success) {
          setCompetitionData(data.data);
        } else {
          setError('Failed to fetch competition data.');
        }
      } catch (err) {
        setError('An error occurred while fetching competition data.');
      } finally {
        setLoading(false);
      }
    };

    fetchCompetitionData();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0000ff" />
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

  if (!competitionData) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>No competition data available.</Text>
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={styles.frame234}
      onPress={() => router.push(`/CompetitionDetail?id=${competitionData.id}`)} // Navigate to League detail
      activeOpacity={0.7}
    >
      <Image
        style={styles.emblem}
        source={{ uri: competitionData.emblem }}
        resizeMode="contain"
      />
      {/* <Text style={styles.competitionName}>{competitionData.name}</Text> */}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  frame234: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    width: 80, // Match the square width of Team
    height: 80, // Match the square height of Team
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: 'rgba(0, 0, 0, 0.08)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
    padding: 8,
  },
  emblem: {
    width: 40,
    height: 40,
    marginBottom: 4, // Space between emblem and name
  },
  competitionName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#23262d',
    textAlign: 'center',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: 14,
  },
});

export default CompetitionRect;