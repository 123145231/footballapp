import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
  Dimensions,
} from 'react-native';
import { Colors } from '@/src/constants/Colors';

export interface StandingTeam {
  position: number;
  team: {
    id: number;
    name: string;
    short_name: string;
    crest: string;
  };
  played_games: number;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  form: string;
}

interface StandingsProps {
  standings: StandingTeam[];
  loading: boolean;
  error: string | null;
}

const Standings: React.FC<StandingsProps> = ({ standings, loading, error }) => {
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Đang tải bảng xếp hạng...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!standings || standings.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Không có dữ liệu bảng xếp hạng</Text>
      </View>
    );
  }

  const renderFormIndicators = (form: string) => {
    const results = form.split(',').map(r => r.trim().toUpperCase());
    return (
      <View style={styles.formIconsContainer}>
        {results.map((result, index) => (
          <View
            key={index}
            style={[
              styles.formIndicator,
              result === 'W' && styles.winIndicator,
              result === 'D' && styles.drawIndicator,
              result === 'L' && styles.loseIndicator,
            ]}
          >
            <Text style={styles.formText}>{result[0]}</Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.mainContainer}>
      <ScrollView horizontal>
        <View style={styles.tableContainer}>
          <View style={styles.headerRow}>
            <View style={[styles.cell, styles.positionCell]}>
              <Text style={styles.headerText}>#</Text>
            </View>
            <View style={[styles.cell, styles.teamCell]}>
              <Text style={styles.headerText}>CLB</Text>
            </View>
            <View style={[styles.cell, styles.statsCell]}>
              <Text style={styles.headerText}>Tr</Text>
            </View>
            <View style={[styles.cell, styles.statsCell]}>
              <Text style={styles.headerText}>T</Text>
            </View>
            <View style={[styles.cell, styles.statsCell]}>
              <Text style={styles.headerText}>H</Text>
            </View>
            <View style={[styles.cell, styles.statsCell]}>
              <Text style={styles.headerText}>B</Text>
            </View>
            <View style={[styles.cell, styles.statsCell]}>
              <Text style={styles.headerText}>BT</Text>
            </View>
            <View style={[styles.cell, styles.statsCell]}>
              <Text style={styles.headerText}>BB</Text>
            </View>
            <View style={[styles.cell, styles.statsCell]}>
              <Text style={styles.headerText}>HS</Text>
            </View>
            <View style={[styles.cell, styles.statsCell]}>
              <Text style={styles.headerText}>Đ</Text>
            </View>
            <View style={[styles.cell, styles.formColumnCell]}>
              <Text style={styles.headerText}>PĐ</Text>
            </View>
          </View>

          <ScrollView>
            {standings.map((team) => (
              <View
                key={team.team.id}
                style={[
                  styles.teamRow,
                  team.position <= 4 && styles.championsRow,
                  team.position >= standings.length - 2 && styles.relegationRow,
                ]}
              >
                <View style={[styles.cell, styles.positionCell]}>
                  <Text style={styles.cellText}>{team.position}</Text>
                </View>
                <View style={[styles.cell, styles.teamCell]}>
                  <Image
                    source={team.team.crest ? { uri: team.team.crest } : require('@/src/assets/images/default-crest.png')}
                    style={styles.teamLogo}
                    resizeMode="contain"
                  />
                  <Text style={styles.teamName} numberOfLines={1}>
                    {team.team.short_name || team.team.name}
                  </Text>
                </View>
                <View style={[styles.cell, styles.statsCell]}>
                  <Text style={styles.cellText}>{team.played_games}</Text>
                </View>
                <View style={[styles.cell, styles.statsCell]}>
                  <Text style={styles.cellText}>{team.won}</Text>
                </View>
                <View style={[styles.cell, styles.statsCell]}>
                  <Text style={styles.cellText}>{team.draw}</Text>
                </View>
                <View style={[styles.cell, styles.statsCell]}>
                  <Text style={styles.cellText}>{team.lost}</Text>
                </View>
                <View style={[styles.cell, styles.statsCell]}>
                  <Text style={styles.cellText}>{team.goals_for}</Text>
                </View>
                <View style={[styles.cell, styles.statsCell]}>
                  <Text style={styles.cellText}>{team.goals_against}</Text>
                </View>
                <View style={[styles.cell, styles.statsCell]}>
                  <Text style={[
                    styles.cellText,
                    team.goal_difference > 0 ? styles.positiveGoals :
                    team.goal_difference < 0 ? styles.negativeGoals : null
                  ]}>
                    {team.goal_difference > 0 ? `+${team.goal_difference}` : team.goal_difference}
                  </Text>
                </View>
                <View style={[styles.cell, styles.statsCell]}>
                  <Text style={[styles.cellText, styles.pointsText]}>{team.points}</Text>
                </View>
                <View style={[styles.cell, styles.formColumnCell]}>
                  {renderFormIndicators(team.form)}
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  tableContainer: {
    minWidth: '100%',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: 'red',
    fontSize: 14,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  teamRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f3f5',
  },
  cell: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  positionCell: {
    width: 35,
  },
  teamCell: {
    width: 160,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  statsCell: {
    width: 40,
  },
  formColumnCell: {
    width: 150,
    paddingHorizontal: 8,
  },
  headerText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#495057',
  },
  cellText: {
    fontSize: 13,
    color: '#495057',
  },
  teamLogo: {
    width: 20,
    height: 20,
    marginRight: 8,
  },
  teamName: {
    flex: 1,
    fontSize: 13,
    color: '#495057',
  },
  pointsText: {
    fontWeight: 'bold',
    color: Colors.primary,
  },
  positiveGoals: {
    color: '#16a34a',
    fontWeight: '600',
  },
  negativeGoals: {
    color: '#dc2626',
    fontWeight: '600',
  },
  championsRow: {
    backgroundColor: '#f0fdf4',
  },
  relegationRow: {
    backgroundColor: '#fef2f2',
  },
  formIconsContainer: {
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
  },
  formIndicator: {
    width: 24,
    height: 24,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
  },
  winIndicator: {
    backgroundColor: '#16a34a',
  },
  drawIndicator: {
    backgroundColor: '#f59e0b',
  },
  loseIndicator: {
    backgroundColor: '#dc2626',
  },
});

export default Standings;
