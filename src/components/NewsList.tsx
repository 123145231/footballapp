import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { fetchAllNews } from "@/src/services/APIs/API";
import { router } from "expo-router";

interface NewsItem {
  id: number | string;
  title: string;
  content?: string;
  thumbnail?: string;
  published_at?: string;
  url?: string;
}

const NewsList: React.FC = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetchAllNews();
        const newsArr = response?.data?.news;
        if (response && response.success && Array.isArray(newsArr)) {
          const sorted = newsArr.sort(
            (a, b) =>
              new Date(b.published_at || 0).getTime() -
              new Date(a.published_at || 0).getTime()
          );
          setNews(sorted.slice(0, 5));
        } else {
          setError(response.message || "Không thể tải tin tức.");
        }
      } catch (err: any) {
        setError(err.message || "Lỗi khi tải tin tức.");
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, []);

  const renderItem = ({ item }: { item: NewsItem }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => {
        router.push({
          pathname: "/NewsView",
          params: { id: item.id.toString() },
        });
      }}
    >
      {item.thumbnail ? (
        <Image source={{ uri: item.thumbnail }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]} />
      )}
      <View style={styles.contentWrapper}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        {item.content ? (
          <Text style={styles.description} numberOfLines={3}>
            {item.content}
          </Text>
        ) : null}
        {item.published_at ? (
          <Text style={styles.date}>
            {new Date(item.published_at).toLocaleDateString()}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <ActivityIndicator
        style={{ marginTop: 30 }}
        size="large"
        color="#22C55E"
      />
    );
  }
  if (error) {
    return (
      <Text style={{ color: "red", textAlign: "center", marginTop: 30 }}>
        {error}
      </Text>
    );
  }

  return (
    <FlatList
      data={news}
      renderItem={renderItem}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={styles.listContent}
      showsHorizontalScrollIndicator={false}
      horizontal
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingVertical: 16,
    paddingHorizontal: 10,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginRight: 16,
    width: 260,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  image: {
    width: "100%",
    height: 120,
    backgroundColor: "#e9ecef",
  },
  imagePlaceholder: {
    width: "100%",
    height: 120,
    backgroundColor: "#e9ecef",
    justifyContent: "center",
    alignItems: "center",
  },
  contentWrapper: {
    padding: 14,
    flex: 1,
    justifyContent: "flex-start",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    color: "#444",
    marginBottom: 8,
  },
  date: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
});

export default NewsList;
