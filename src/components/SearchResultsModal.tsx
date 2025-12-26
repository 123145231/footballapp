import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/src/constants/Colors';
import { router } from 'expo-router';

// Define interfaces for search results
interface NewsItem {
  id: number;
  title: string;
  summary: string;
  thumbnail: string;
  source: string;
  created_at: string;
}

interface CompetitionData {
  id: number;
  name: string;
  code: string;
  type: string;
  emblem: string;
  current_season?: {
    id: number;
    name: string;
    start_date: string | null;
    end_date: string | null;
  };
  similarity?: string;
}

interface Competition {
  competition: CompetitionData;
  latest_news: NewsItem[];
}

interface TeamData {
  id: number;
  name: string;
  tla: string;
  short_name: string;
  crest: string;
  founded: number;
  venue: string;
  similarity?: string;
}

interface Team {
  team: TeamData;
  competitions: Competition[];
  latest_news: NewsItem[];
}

interface SearchResultsData {
  teams: Team[] | null;
  competitions: Competition[] | null;
  news?: NewsItem[] | null;
}

interface SearchResultsProps {
  isVisible: boolean;
  onClose: () => void;
  results: SearchResultsData | null;
  loading: boolean;
  error: string | null;
}

type FilterType = 'all' | 'teams' | 'competitions' | 'news';

const SearchResultsModal: React.FC<SearchResultsProps> = ({
  isVisible,
  onClose,
  results,
  loading,
  error,
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  const navigateToTeamDetail = (teamId: number) => {
    onClose();
    router.push(`/team/${teamId}`);
  };

  const navigateToCompetitionDetail = (competitionId: number) => {
    onClose();
    router.push(`/CompetitionDetail?id=${competitionId}`);
  };

  const navigateToNewsDetail = (newsId: number) => {
    onClose();
    router.push(`/NewsView?id=${newsId}`);
  };  const renderTeams = () => {
    if (!results?.teams || results.teams.length === 0) {
      return <Text style={styles.emptyText}>Không tìm thấy đội bóng nào</Text>;
    }

    return (
      <>
        {results.teams.map((item) => (
          <TouchableOpacity
            key={`team-${item.team.id}`}
            style={styles.teamItem}
            onPress={() => navigateToTeamDetail(item.team.id)}
          >
            <Image
              source={{ uri: item.team.crest }}
              style={styles.teamLogo}
              defaultSource={require('@/src/assets/images/default-crest.png')}
            />
            <View style={styles.teamInfo}>
              <Text style={styles.teamName}>{item.team.name}</Text>
              <Text style={styles.teamVenue}>{item.team.venue}</Text>
              {item.team.similarity && (
                <Text style={styles.similarityText}>Độ trùng khớp: {item.team.similarity}</Text>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </>
    );
  };  const renderCompetitions = () => {
    const competitions = results?.competitions;

    if (!competitions || competitions.length === 0) {
      return <Text style={styles.emptyText}>Không tìm thấy giải đấu nào</Text>;
    }

    // Extract competition data from the structure and remove duplicates
    const competitionData = competitions.map(item => item.competition);
    const uniqueCompetitions = Array.from(
      new Map(competitionData.map(item => [item.id, item])).values()
    );

    return (
      <>
        {uniqueCompetitions.map((item) => (
          <TouchableOpacity
            key={`comp-${item.id}`}
            style={styles.competitionItem}
            onPress={() => navigateToCompetitionDetail(item.id)}
          >
            <Image
              source={{ uri: item.emblem }}
              style={styles.competitionLogo}
              defaultSource={require('@/src/assets/images/logo_ball.png')}
            />
            <View style={styles.competitionInfo}>
              <Text style={styles.competitionName}>{item.name}</Text>
              <View style={[
                styles.typeTagContainer,
                item.type === "LEAGUE"
                  ? styles.leagueTypeTag
                  : item.type === "CUP"
                    ? styles.cupTypeTag
                    : styles.otherTypeTag
              ]}>
                <Text style={styles.typeTagText}>{item.type}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </>
    );
  };
  const renderNews = () => {
    const allNews = results?.news;

    if (!allNews || allNews.length === 0) {
      return <Text style={styles.emptyText}>Không tìm thấy tin tức nào</Text>;
    }

    // Remove duplicates based on news id
    const uniqueNews = Array.from(
      new Map(allNews.map(item => [item.id, item])).values()
    );

    return (
      <>
        {uniqueNews.map((item) => (
          <TouchableOpacity
            key={`news-${item.id}`}
            style={styles.newsItem}
            onPress={() => navigateToNewsDetail(item.id)}
          >
            {/* <Image
              source={{ uri: item.thumbnail }}
              style={styles.newsThumbnail}
              defaultSource={require('@/src/assets/images/news_placeholder.png')}
            /> */}
            <View style={styles.newsContent}>
              <Text style={styles.newsTitle} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.newsSummary} numberOfLines={2}>{item.summary}</Text>
              <View style={styles.newsFooter}>
                <Text style={styles.newsSource}>{item.source}</Text>
                <Text style={styles.newsDate}>
                  {new Date(item.created_at).toLocaleDateString('vi-VN')}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </>
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Đang tìm kiếm...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#ff6b6b" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      );
    }

    if (!results) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>Nhập từ khóa để tìm kiếm</Text>
        </View>
      );
    }    const hasTeams = results.teams && results.teams.length > 0;
    const hasCompetitions = results.competitions && results.competitions.length > 0;
    const hasNews = results.news && results.news.length > 0;

    if (!hasTeams && !hasCompetitions && !hasNews) {
      return (
        <View style={styles.centerContainer}>
          <Ionicons name="search-outline" size={48} color="#999" />
          <Text style={styles.emptyText}>Không có kết quả phù hợp</Text>
        </View>
      );
    }

    return (
      <>
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterButton, activeFilter === 'all' && styles.activeFilterButton]}
            onPress={() => setActiveFilter('all')}
          >
            <Text style={[styles.filterText, activeFilter === 'all' && styles.activeFilterText]}>Tất cả</Text>
          </TouchableOpacity>

          {hasTeams && (
            <TouchableOpacity
              style={[styles.filterButton, activeFilter === 'teams' && styles.activeFilterButton]}
              onPress={() => setActiveFilter('teams')}
            >
              <Text style={[styles.filterText, activeFilter === 'teams' && styles.activeFilterText]}>Đội bóng</Text>
            </TouchableOpacity>
          )}

          {hasCompetitions && (
            <TouchableOpacity
              style={[styles.filterButton, activeFilter === 'competitions' && styles.activeFilterButton]}
              onPress={() => setActiveFilter('competitions')}
            >
              <Text style={[styles.filterText, activeFilter === 'competitions' && styles.activeFilterText]}>Giải đấu</Text>
            </TouchableOpacity>
          )}

          {hasNews && (
            <TouchableOpacity
              style={[styles.filterButton, activeFilter === 'news' && styles.activeFilterButton]}
              onPress={() => setActiveFilter('news')}
            >
              <Text style={[styles.filterText, activeFilter === 'news' && styles.activeFilterText]}>Tin tức</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView style={styles.resultsContainer} showsVerticalScrollIndicator={false}>
          {(activeFilter === 'all' || activeFilter === 'teams') && hasTeams && (
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Đội bóng</Text>
              {renderTeams()}
            </View>
          )}

          {(activeFilter === 'all' || activeFilter === 'competitions') && hasCompetitions && (
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Giải đấu</Text>
              {renderCompetitions()}
            </View>
          )}

          {(activeFilter === 'all' || activeFilter === 'news') && hasNews && (
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Tin tức</Text>
              {renderNews()}
            </View>
          )}
          <View style={{height: 20}} />
        </ScrollView>
      </>
    );
  };

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Kết quả tìm kiếm</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.content}>
          {renderContent()}
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  placeholder: {
    width: 24,
  },
  content: {
    flex: 1,
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginHorizontal: 5,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  activeFilterButton: {
    backgroundColor: Colors.primary,
  },
  filterText: {
    fontSize: 14,
    color: '#666',
  },
  activeFilterText: {
    color: '#fff',
    fontWeight: '500',
  },
  resultsContainer: {
    flex: 1,
    padding: 10,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 16,
  },
  errorText: {
    marginTop: 10,
    color: '#ff6b6b',
    fontSize: 16,
    textAlign: 'center',
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
    textAlign: 'center',
  },
  sectionContainer: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  teamItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  teamLogo: {
    width: 50,
    height: 50,
    marginRight: 15,
  },
  teamInfo: {
    flex: 1,
  },
  teamName: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
    color: '#333',
  },
  teamVenue: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  similarityText: {
    fontSize: 12,
    color: Colors.primary,
  },
  competitionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  competitionLogo: {
    width: 40,
    height: 40,
    marginRight: 15,
  },
  competitionInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  competitionName: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  typeTagContainer: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 60,
    alignItems: 'center',
  },
  typeTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  leagueTypeTag: {
    backgroundColor: '#16a34a', // Green for leagues
  },
  cupTypeTag: {
    backgroundColor: '#ca8a04', // Gold/yellow for cups
  },
  otherTypeTag: {
    backgroundColor: '#6366f1', // Purple for other types
  },
  newsItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 10,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  newsThumbnail: {
    width: 100,
    height: 100,
  },
  newsContent: {
    flex: 1,
    padding: 10,
    justifyContent: 'space-between',
  },
  newsTitle: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  newsSummary: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  newsFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  newsSource: {
    fontSize: 11,
    color: Colors.primary,
    fontWeight: '500',
  },
  newsDate: {
    fontSize: 11,
    color: '#999',
  },
});

export default SearchResultsModal;
