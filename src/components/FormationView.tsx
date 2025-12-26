import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Colors } from '@/src/constants/Colors';

interface Player {
  id: number;
  name: string;
  position: string;
  shirt_number: number;
  grid: string;
  teamColor?: string;
  statistics?: {
    rating: number;
  };
}

interface FormationViewProps {
  players: Player[];
  formation: string;
  isHome?: boolean; // true = bottom team, false = top team
}

export const FormationView = ({
  players,
  formation,
  isHome = true
}: FormationViewProps) => {
  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height;
  const PITCH_WIDTH = screenWidth;
  const PITCH_HEIGHT = screenHeight * 1.4;
  const PLAYER_SIZE = Math.max(40, PITCH_WIDTH * 0.12);

  // Hàm rút gọn tên cầu thủ
  const shortenPlayerName = (fullName: string) => {
    const names = fullName.split(' ');
    if (names.length === 1) return fullName;

    // Lấy chữ cái đầu của tất cả các từ trừ từ cuối
    const initials = names.slice(0, -1).map(name => name[0]);
    const lastName = names[names.length - 1];

    return `${initials.join('.')}.${lastName}`;
  };

  const calculatePosition = (grid: string, isHomeTeam: boolean) => {
    const [row, col] = grid.split(':').map(Number);

    // Điều chỉnh vị trí dọc (theo hàng)
    let verticalPercentage;
    if (isHomeTeam) {
      // Đội nhà (phía trên)
      switch (row) {
        case 4: // Tiền đạo
          verticalPercentage = 35;
          break;
        case 3: // Tiền vệ
          verticalPercentage = 25;
          break;
        case 2: // Hậu vệ
          verticalPercentage = 15;
          break;
        case 1: // Thủ môn
          verticalPercentage = 5;
          break;
        default:
          verticalPercentage = 35;
      }
    } else {
      // Đội khách (phía dưới) - đối xứng với đội nhà qua đường giữa sân
      switch (row) {
        case 4: // Tiền đạo
          verticalPercentage = 55; // 100 - 35
          break;
        case 3: // Tiền vệ
          verticalPercentage = 65; // 100 - 25
          break;
        case 2: // Hậu vệ
          verticalPercentage = 82; // 100 - 15
          break;
        case 1: // Thủ môn
          verticalPercentage = 93; // 100 - 5
          break;
        default:
          verticalPercentage = 65;
      }
    }

    // Tính toán vị trí ngang dựa trên số cầu thủ trong hàng
    const playersInRow = players.filter(p => {
      const [pRow] = p.grid.split(':').map(Number);
      const pIsHome = p.teamColor === Colors.primary;
      return pRow === row && pIsHome === isHomeTeam;
    }).length;

    let horizontalPercentage;
    if (playersInRow === 1) {
      // Nếu chỉ có 1 cầu thủ trong hàng (thủ môn), đặt ở giữa
      horizontalPercentage = 50;
    } else {
      // Tính toán khoảng cách đều nhau giữa các cầu thủ
      const margin = 15; // Khoảng cách từ biên
      const usableWidth = 100 - (2 * margin); // Chiều rộng có thể sử dụng
      const spacing = usableWidth / (playersInRow - 1); // Khoảng cách giữa các cầu thủ
      horizontalPercentage = margin + (spacing * (col - 1)); // col bắt đầu từ 1
    }

    const x = (PITCH_WIDTH * horizontalPercentage) / 100;
    const y = (PITCH_HEIGHT * verticalPercentage) / 100;

    return { x, y };
  };

  const getPositionAbbr = (position: string) => {
    if (position.includes('Goalkeeper')) return 'GK';
    if (position.includes('Defender')) return 'DEF';
    if (position.includes('Midfielder')) return 'MID';
    if (position.includes('Forward') || position.includes('Striker')) return 'FWD';
    return position.slice(0, 3);
  };

  // Hàm để xác định màu dựa trên điểm đánh giá
  const getRatingColor = (rating: number | undefined) => {
    if (rating === undefined) return 'rgba(204, 204, 204, 0.3)'; // Màu xám trong suốt cho cầu thủ không có điểm

    if (rating >= 7.5) return 'rgba(34, 197, 94, 0.8)'; // Xanh lá đậm cho điểm cao
    if (rating >= 6.5) return 'rgba(16, 185, 129, 0.8)'; // Xanh lá nhạt cho điểm khá
    if (rating >= 5.5) return 'rgba(245, 158, 11, 0.8)'; // Vàng cho điểm trung bình
    if (rating >= 4.5) return 'rgba(249, 115, 22, 0.8)'; // Cam cho điểm thấp
    return 'rgba(239, 68, 68, 0.8)'; // Đỏ cho điểm rất thấp
  };

  return (
    <View style={[styles.container, {
      width: PITCH_WIDTH,
      height: PITCH_HEIGHT,
    }]}>
      {/* Vẽ sân bóng */}
      <View style={styles.pitchLines}>
        <View style={styles.centerLine} />
        <View style={styles.centerCircle} />
        <View style={styles.penaltyAreaTop} />
        <View style={styles.penaltyAreaBottom} />
        <View style={styles.goalAreaTop} />
        <View style={styles.goalAreaBottom} />
        <View style={[styles.cornerArc, styles.cornerTopLeft]} />
        <View style={[styles.cornerArc, styles.cornerTopRight]} />
        <View style={[styles.cornerArc, styles.cornerBottomLeft]} />
        <View style={[styles.cornerArc, styles.cornerBottomRight]} />
      </View>

      {/* Vẽ cầu thủ */}
      {players.map((player) => {
        const isHomeTeam = player.teamColor === Colors.primary;
        const position = calculatePosition(player.grid, isHomeTeam);
        const shortName = shortenPlayerName(player.name);
        const rating = player.statistics?.rating;
        const ratingColor = getRatingColor(rating);

        return (
          <View
            key={player.id}
            style={[
              styles.playerContainer,
              {
                left: position.x - PLAYER_SIZE / 2,
                top: position.y - PLAYER_SIZE / 2,
                width: PLAYER_SIZE * 1.5,
              },
            ]}
          >
            {!isHomeTeam && (
              <View style={styles.playerInfo}>
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={[styles.playerName, {
                    fontSize: PLAYER_SIZE * 0.25,
                    marginBottom: 2,
                    width: PLAYER_SIZE * 1.5,
                  }]}
                >
                  {shortName}
                </Text>
                {rating !== undefined && (
                  <View style={[styles.ratingContainer, {
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 4,
                  }]}>
                    <Text style={[styles.playerRating, {
                      fontSize: PLAYER_SIZE * 0.25,
                      fontWeight: 'bold',
                      color: 'white',
                      textShadowColor: 'rgba(0, 0, 0, 0.75)',
                      textShadowOffset: { width: 1, height: 1 },
                      textShadowRadius: 2,
                    }]}>
                      {rating.toFixed(1)}
                    </Text>
                    <Text style={[styles.starIcon, {
                      fontSize: PLAYER_SIZE * 0.2,
                      marginLeft: 2,
                      textShadowColor: 'rgba(0, 0, 0, 0.75)',
                      textShadowOffset: { width: 1, height: 1 },
                      textShadowRadius: 2,
                    }]}>
                      ★
                    </Text>
                  </View>
                )}
              </View>
            )}
            <View style={[styles.player, {
              backgroundColor: ratingColor,
              width: PLAYER_SIZE,
              height: PLAYER_SIZE,
              borderRadius: PLAYER_SIZE / 2,
              borderColor: player.teamColor || '#DC2626',
              borderWidth: 2,
              alignItems: 'center',
              justifyContent: 'center',
            }]}>
              <Text style={[styles.playerNumber, {
                fontSize: PLAYER_SIZE * 0.4,
                color: 'white',
                fontWeight: 'bold',
              }]}>
                {player.shirt_number}
              </Text>
            </View>
            {isHomeTeam && (
              <View style={[styles.playerInfo, { marginTop: 4 }]}>
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={[styles.playerName, {
                    fontSize: PLAYER_SIZE * 0.25,
                    marginBottom: 2,
                    width: PLAYER_SIZE * 1.5,
                  }]}
                >
                  {shortName}
                </Text>
                {rating !== undefined && (
                  <View style={[styles.ratingContainer, {
                    flexDirection: 'row',
                    alignItems: 'center',
                  }]}>
                    <Text style={[styles.playerRating, {
                      fontSize: PLAYER_SIZE * 0.25,
                      fontWeight: 'bold',
                      color: 'white',
                      textShadowColor: 'rgba(0, 0, 0, 0.75)',
                      textShadowOffset: { width: 1, height: 1 },
                      textShadowRadius: 2,
                    }]}>
                      {rating.toFixed(1)}
                    </Text>
                    <Text style={[styles.starIcon, {
                      fontSize: PLAYER_SIZE * 0.2,
                      marginLeft: 2,
                      textShadowColor: 'rgba(0, 0, 0, 0.75)',
                      textShadowOffset: { width: 1, height: 1 },
                      textShadowRadius: 2,
                    }]}>
                      ★
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#15803D',
    overflow: 'hidden',
    position: 'relative',
  },
  pitchLines: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  centerLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.8)',
  },
  centerCircle: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.8)',
    transform: [{ translateX: -35 }, { translateY: -35 }],
  },
  penaltyAreaTop: {
    position: 'absolute',
    top: 0,
    left: '20%',
    width: '60%',
    height: '15%',
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  penaltyAreaBottom: {
    position: 'absolute',
    bottom: 0,
    left: '20%',
    width: '60%',
    height: '15%',
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  goalAreaTop: {
    position: 'absolute',
    top: 0,
    left: '35%',
    width: '30%',
    height: '6%',
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  goalAreaBottom: {
    position: 'absolute',
    bottom: 0,
    left: '35%',
    width: '30%',
    height: '6%',
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  cornerArc: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderBottomRightRadius: 20,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 0,
    borderRightWidth: 0,
    borderBottomLeftRadius: 20,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
    borderTopRightRadius: 20,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 0,
    borderRightWidth: 0,
    borderTopLeftRadius: 20,
  },
  playerContainer: {
    position: 'absolute',
    alignItems: 'center',
  },
  playerInfo: {
    alignItems: 'center',
    marginBottom: 4,
  },
  player: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  playerNumber: {
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  playerName: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerRating: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  starIcon: {
    color: '#FFD700',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});

export default FormationView;
