import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ActivityIndicator,
} from 'react-native';
import { getTeamDetails } from '@/src/services/APIs/API'; // Import the function
import { Team as TeamInterface } from '@/src/interfaces/Fixtures'; // Use the Team interface from Fixtures.ts

interface TeamProps {
  id: number;
}

const Team: React.FC<TeamProps> = ({ id }) => {
  const [teamData, setTeamData] = useState<TeamInterface | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTeamData = async () => {
      try {
        setLoading(true);
        const data = await getTeamDetails(id);

        // Log the fetched data for debugging
        // console.log('Fetched Team Data:', data);

        if (data.success) {
          // Map the API response to the TeamInterface
          const mappedData: TeamInterface = {
            id: data.data.team.id,
            name: data.data.team.name,
            short_name: data.data.team.short_name, // Map short_name correctly
            tla: data.data.team.tla,
            crest: data.data.team.crest,
          };
          setTeamData(mappedData);
        } else {
          setError('Failed to fetch team data.');
        }
      } catch (err) {
        console.error('Error fetching team data:', err);
        setError('An error occurred while fetching team data.');
      } finally {
        setLoading(false);
      }
    };

    fetchTeamData();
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

  if (!teamData) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>No team data available.</Text>
      </View>
    );
  }

  return (
    <View style={styles.frame234}>
      <Image
        style={styles.crest}
        source={{ uri: teamData.crest || undefined }}
        resizeMode="contain"
        />
        <Text style={styles.shortName}>{teamData.short_name}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  frame234: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    width: 80, // Square width
    height: 80, // Square height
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
  crest: {
    width: 40,
    height: 40,
    marginBottom: 4, // Space between crest and name
  },
  shortName: {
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

export default Team;