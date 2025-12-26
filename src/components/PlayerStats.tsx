import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Colors } from '../constants/Colors';
import { LineupData, LineupPlayer } from '../interfaces/Fixtures';

// Helper function to handle empty image URIs
const getValidImageSource = (uri?: string) => {
  return uri && uri.trim() !== '' ? { uri } : require('@/src/assets/images/default-crest.png');
};

interface PlayerStatsProps {
  homeLineup?: LineupData;
  awayLineup?: LineupData;
  activeTeam: 'home' | 'away';
  homeTeamCrest?: string;
  awayTeamCrest?: string;
  homeTeamName?: string;
  awayTeamName?: string;
}

export const PlayerStats = ({
  homeLineup,
  awayLineup,
  activeTeam,
  homeTeamCrest,
  awayTeamCrest,
  homeTeamName,
  awayTeamName,
}: PlayerStatsProps) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<LineupPlayer | null>(null);

  const currentLineup = activeTeam === 'home' ? homeLineup : awayLineup;

  if (!currentLineup) {
    return (
      <View style={styles.noStatsContainer}>
        <Text style={styles.noStatsText}>Không có dữ liệu đội hình</Text>
      </View>
    );
  }

  // Tạo danh sách cầu thủ từ đội hình đã chọn
  const startingPlayers = Object.values(currentLineup.startXI || {}).map(player => ({
    ...player,
    is_substitute: 0,
  }));

  const substitutePlayers = Object.values(currentLineup.sub || {});

  // Hàm phân loại vị trí cầu thủ để sắp xếp
  const getPositionPriority = (position: string | null) => {
    if (!position) return 4;
    if (position.includes('Goalkeeper') ) return 1;
    if (position.includes('Back') ) return 2;
    if (position.includes('Midfield')) return 3;
    if (position.includes('Winger') || position.includes("Forward")) return 4;
    return 5;
  };

  // Sắp xếp cầu thủ theo vị trí
  const sortedStartingPlayers = [...startingPlayers].sort(
    (a, b) => getPositionPriority(a.position) - getPositionPriority(b.position)
  );

  const sortedSubPlayers = [...substitutePlayers].sort(
    (a, b) => getPositionPriority(a.position) - getPositionPriority(b.position)
  );

  const handlePlayerPress = (player: LineupPlayer) => {
    setSelectedPlayer(player);
    setModalVisible(true);
  };

  return (
    <View style={styles.playerStatsSection}>
      <Text style={styles.sectionTitle}>Đội hình chính</Text>
      {sortedStartingPlayers.map((player) => (
        <TouchableOpacity
          key={player.id}
          style={styles.playerListItem}
          onPress={() => handlePlayerPress(player)}
        >
          <Text style={styles.playerName}>
            {player.name || 'Unknown Player'}
          </Text>
          <View style={styles.playerArrow}>
            <Text>›</Text>
          </View>
        </TouchableOpacity>
      ))}

      <Text style={[styles.sectionTitle, {marginTop: 20}]}>Dự bị</Text>
      {sortedSubPlayers.length > 0 ? sortedSubPlayers.map((player) => (
        <TouchableOpacity
          key={player.id}
          style={styles.playerListItem}
          onPress={() => handlePlayerPress(player)}
        >
          <Text style={styles.playerName}>
            {player.name || 'Unknown Player'}
          </Text>
          <View style={styles.playerArrow}>
            <Text>›</Text>
          </View>
        </TouchableOpacity>
      )) : (
        <Text style={styles.noStatsText}>Không có dữ liệu dự bị</Text>
      )}

      {/* Modal for player details */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Thống kê cầu thủ</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </TouchableOpacity>
            </View>

            {selectedPlayer && (
              <ScrollView style={styles.modalBody}>
                <View style={styles.playerHeader}>
                  <Text style={styles.modalPlayerNumber}>
                    #{selectedPlayer.shirt_number || '?'}
                  </Text>
                  <Text style={styles.modalPlayerName}>
                    {selectedPlayer.name || 'Unknown Player'}
                  </Text>
                  <View style={styles.positionBadge}>
                    <Text style={styles.modalPlayerPosition}>
                      {selectedPlayer.position || 'Unknown'}
                    </Text>
                  </View>
                </View>

                {selectedPlayer.statistics ? (
                  <View style={styles.playerStatsContainer}>
                    <View style={styles.playerStatsGrid}>
                      <View style={styles.playerStatItem}>
                        <Text style={styles.playerStatLabel}>Đánh giá</Text>
                        <Text style={styles.playerStatValue}>
                          {selectedPlayer.statistics.rating ? selectedPlayer.statistics.rating.toFixed(1) : 'N/A'}
                        </Text>
                      </View>
                      <View style={styles.playerStatItem}>
                        <Text style={styles.playerStatLabel}>Phút thi đấu</Text>
                        <Text style={styles.playerStatValue}>
                          {selectedPlayer.statistics.minutesPlayed || 'N/A'}
                        </Text>
                      </View>
                      <View style={styles.playerStatItem}>
                        <Text style={styles.playerStatLabel}>XG</Text>
                        <Text style={styles.playerStatValue}>
                          {selectedPlayer.statistics.expectedGoals ? selectedPlayer.statistics.expectedGoals.toFixed(2) : 'N/A'}
                        </Text>
                      </View>
                      <View style={styles.playerStatItem}>
                        <Text style={styles.playerStatLabel}>XA</Text>
                        <Text style={styles.playerStatValue}>
                          {selectedPlayer.statistics.expectedAssists ? selectedPlayer.statistics.expectedAssists.toFixed(2) : 'N/A'}
                        </Text>
                      </View>
                      {selectedPlayer.position?.includes('Goalkeeper') || selectedPlayer.position === 'G' ? (
                        <>
                          <View style={styles.playerStatItem}>
                            <Text style={styles.playerStatLabel}>Cứu thua</Text>
                            <Text style={styles.playerStatValue}>
                              {selectedPlayer.statistics.saves || 'N/A'}
                            </Text>
                          </View>
                          <View style={styles.playerStatItem}>
                            <Text style={styles.playerStatLabel}>Đấm bóng</Text>
                            <Text style={styles.playerStatValue}>
                              {selectedPlayer.statistics.punches || 'N/A'}
                            </Text>
                          </View>
                        </>
                      ) : (
                        <>
                          <View style={styles.playerStatItem}>
                            <Text style={styles.playerStatLabel}>Chạm bóng</Text>
                            <Text style={styles.playerStatValue}>
                              {selectedPlayer.statistics.touches || 'N/A'}
                            </Text>
                          </View>
                          <View style={styles.playerStatItem}>
                            <Text style={styles.playerStatLabel}>Đường chuyền</Text>
                            <Text style={styles.playerStatValue}>
                              {selectedPlayer.statistics.totalPass || 'N/A'}
                            </Text>
                          </View>
                        </>
                      )}
                      <View style={styles.playerStatItem}>
                        <Text style={styles.playerStatLabel}>Đường chuyền chính xác</Text>
                        <Text style={styles.playerStatValue}>
                          {selectedPlayer.statistics.accuratePass || 'N/A'}
                        </Text>
                      </View>
                      <View style={styles.playerStatItem}>
                        <Text style={styles.playerStatLabel}>Kiến tạo</Text>
                        <Text style={styles.playerStatValue}>
                          {selectedPlayer.statistics.goalAssist || 'N/A'}
                        </Text>
                      </View>
                    </View>
                  </View>
                ) : (
                  <Text style={styles.noStatsText}>Không có thống kê</Text>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

// Component TeamTabs để quản lý tab chọn đội
export const TeamTabs = ({
  activeTeam,
  setActiveTeam,
  homeTeamCrest,
  awayTeamCrest,
  homeTeamName,
  awayTeamName
}: {
  activeTeam: 'home' | 'away';
  setActiveTeam: (team: 'home' | 'away') => void;
  homeTeamCrest?: string;
  awayTeamCrest?: string;
  homeTeamName?: string;
  awayTeamName?: string;
}) => {
  return (
    <View style={styles.teamTabContainer}>
      <TouchableOpacity
        style={[styles.teamTab, activeTeam === 'home' && styles.activeTeamTab]}
        onPress={() => setActiveTeam('home')}
      >
        <Image
          source={getValidImageSource(homeTeamCrest)}
          style={styles.teamTabLogo}
        />
        <Text style={[styles.teamTabText, activeTeam === 'home' && styles.activeTeamTabText]}>
          {homeTeamName || 'Home Team'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.teamTab, activeTeam === 'away' && styles.activeTeamTab]}
        onPress={() => setActiveTeam('away')}
      >
        <Image
          source={getValidImageSource(awayTeamCrest)}
          style={styles.teamTabLogo}
        />
        <Text style={[styles.teamTabText, activeTeam === 'away' && styles.activeTeamTabText]}>
          {awayTeamName || 'Away Team'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  teamTabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginTop: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  teamTab: {
    flex: 1,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTeamTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  teamTabLogo: {
    width: 24,
    height: 24,
    marginRight: 8,
  },
  teamTabText: {
    fontSize: 14,
    color: '#666',
  },
  activeTeamTabText: {
    color: Colors.primary,
    fontWeight: '500',
  },
  playerStatsSection: {
    padding: 15,
    backgroundColor: '#f8f9fa',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  playerListItem: {
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 8,
    padding: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerArrow: {
    marginLeft: 'auto',
  },
  playerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  playerNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginRight: 10,
    width: 30,
  },
  playerName: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  playerPosition: {
    fontSize: 14,
    color: '#666',
    marginRight: 10,
  },
  playerStatsContainer: {
    marginTop: 8,
  },
  playerStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  playerStatItem: {
    width: '48%',
    marginBottom: 10,
    padding: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 6,
  },
  playerStatLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  playerStatValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  noStatsContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noStatsText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 10,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: Colors.primary,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
  },
  modalBody: {
    padding: 15,
    maxHeight: '90%',
  },
  modalPlayerNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    marginRight: 10,
  },
  modalPlayerName: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  positionBadge: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  modalPlayerPosition: {
    fontSize: 14,
    color: '#666',
  },
});
