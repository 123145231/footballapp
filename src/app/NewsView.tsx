import React, { useEffect, useState, useRef } from "react";
import {
    View,
    ScrollView,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
} from "react-native";
import { Header } from "@/src/components/Header";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Comments from "@/src/components/Comments";
import { fetchNewsDetail, saveNews, unsaveNews } from "../services/APIs/API";
import { ActivityIndicator } from "react-native-paper";

// Define a type for our news data
interface NewsData {
    id: number;
    title: string;
    content: string;
    thumbnail: string | null;
    published_at: string | null;
    is_saved: boolean;
    [key: string]: any; // For any other properties we might need
}

const NewsView = () => {
    const [newsData, setNewsData] = useState<NewsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSaved, setIsSaved] = useState(false);
    const [feedback, setFeedback] = useState<string | null>(null);
    const { id } = useLocalSearchParams(); // Get the news ID from the URL params

    const toggleSaveNews = async () => {
        if (!newsData || !newsData.id) return;

        try {
            // First update the UI optimistically
            const newSavedState = !isSaved;
            setIsSaved(newSavedState);

            // Update the newsData object to reflect the change
            setNewsData((prevData) =>
                prevData ? { ...prevData, is_saved: newSavedState } : null
            );

            // Show feedback message
            setFeedback(newSavedState ? "Đã lưu tin" : "Đã bỏ lưu");



            // Then call the API
            if (newSavedState) {
                await saveNews(String(newsData.id));
            } else {
                await unsaveNews(String(newsData.id));
            }
        } catch (error) {
            // Revert on error
            setIsSaved((prev) => !prev);
            setNewsData((prevData) =>
                prevData ? { ...prevData, is_saved: !prevData.is_saved } : null
            );
            console.error("Error toggling save status:", error);
        }
    };
    useEffect(() => {
        const fetchNewsData = async () => {
            try {
                setLoading(true);
                setError(null);

                // Replace with your API endpoint
                // Convert id to number, handling string or string array cases
                let newsId: number;
                if (typeof id === "string") {
                    newsId = parseInt(id, 10);
                } else if (Array.isArray(id)) {
                    // If id is an array, take the first element
                    newsId = parseInt(id[0], 10);
                } else {
                    // Default fallback
                    newsId = Number(id);
                }

                const response = await fetchNewsDetail(newsId);

                const result = await response;
                if (result.success) {
                    const newsItem = result.data.news;
                    setNewsData(newsItem);
                    // Set the initial saved state from the API response
                    setIsSaved(!!newsItem.is_saved);
                } else {
                    setError(result.message || "Failed to fetch news data");
                }
            } catch (err) {
                setError("An error occurred while fetching news data");
                console.error("Fetch error:", err);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchNewsData();
        }
    }, [id]);  // Custom header with bookmark icon
    const renderHeader = () => (
        <Header
            title="Chi tiết tin"
            showBack
        />
    );

    if (loading) {
        return (
            <View style={styles.container}>
                {renderHeader()}
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#2196F3" />
                    <Text style={styles.loadingText}>Loading...</Text>
                </View>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.container}>
                {renderHeader()}
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            </View>
        );
    }

    if (!newsData) {
        return (
            <View style={styles.container}>
                {renderHeader()}
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>No news data available</Text>
                </View>
            </View>
        );
    }
    return (
        <View style={styles.container}>
            {renderHeader()}
            <View style={styles.mainContent}>
                <ScrollView style={styles.scrollView}>
                    {newsData.thumbnail && (
                        <View style={styles.imageContainer}>
                            <Image
                                source={{ uri: newsData.thumbnail as string }}
                                style={styles.image}
                                defaultSource={require("@/src/assets/images/logo_ball.png")}
                            />
                        </View>
                    )}<View style={styles.content}><Text style={styles.category}>TIN TỨC BÓNG ĐÁ</Text>
                        <View style={styles.titleContainer}>
                            <Text style={styles.title}>{newsData.title}</Text>
                            <TouchableOpacity
                                style={styles.bookmarkButton}
                                onPress={toggleSaveNews}
                            >

                                <Ionicons
                                    name={isSaved ? "bookmark" : "bookmark-outline"}
                                    size={24}
                                    color={isSaved ? "#FFD700" : "#666"}
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Feedback message below the title */}
                        {feedback && (
                            <Text style={styles.feedbackText}>{feedback}</Text>
                        )}

                        {newsData.published_at && (
                            <View style={styles.metaInfo}>
                                <Text style={styles.date}>
                                    {new Date(newsData.published_at as string).toLocaleDateString(
                                        "vi-VN",
                                        {
                                            weekday: "long",
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        }
                                    )}
                                </Text>
                            </View>
                        )}
                        <View style={styles.divider} />
                        {newsData.content && (
                            <View style={styles.contentBody}>
                                <Text style={styles.description}>{newsData.content}</Text>
                            </View>
                        )}
                    </View>
                    {/* Comments section in ScrollView */}
                    {newsData.id && (
                        <View style={styles.commentsWrapper}>
                            <View style={styles.commentsContainer}>
                                <Comments newsId={newsData.id.toString()} />
                            </View>
                        </View>
                    )}
                    {/* Add extra padding at bottom for keyboard */}
                    <View style={{ height: 100 }} />
                </ScrollView>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f5f5",
    },
    scrollView: {
        flex: 1,
    },
    imageContainer: {
        width: "100%",
        height: 250,
        backgroundColor: "#000",
    },
    image: {
        width: "100%",
        height: "100%",
        resizeMode: "cover",
    },
    content: {
        padding: 20,
        backgroundColor: "white",
        margin: 16,
        borderRadius: 12,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    category: {
        fontSize: 14,
        fontWeight: "600",
        color: "#2196F3",
        marginBottom: 8,
        textTransform: "uppercase",
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#222",
        marginBottom: 12,
        lineHeight: 32,
    },
    metaInfo: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 16,
    },
    date: {
        fontSize: 14,
        color: "#666",
        fontStyle: "italic",
    },
    divider: {
        height: 1,
        backgroundColor: "#eee",
        marginVertical: 16,
    },
    description: {
        fontSize: 16,
        color: "#444",
        lineHeight: 24,
    },
    paragraph: {
        fontSize: 16,
        lineHeight: 24,
        textAlign: "justify",
        color: "#444",
    },
    quote: {
        fontStyle: "italic",
        paddingHorizontal: 20,
        borderLeftWidth: 3,
        borderLeftColor: "#2196F3",
        color: "#555",
        backgroundColor: "rgba(33, 150, 243, 0.05)",
    },
    lineBreak: {
        height: 24,
    },
    quoteContainer: {
        marginVertical: 8,
    },
    paragraphSpace: {
        height: 16,
    },
    headerWrapper: {
        position: "relative",
        width: "100%",
        backgroundColor: "white",
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
    chatButton: {
        position: "absolute",
        right: 16,
        top: "65%",
        transform: [{ translateY: -12 }], // Half of icon size
        width: 40,
        height: 40,
        justifyContent: "center",
        alignItems: "center",
    },
    commentsSection: {
        marginTop: 8,
        marginBottom: 16,
        backgroundColor: "white",
        borderRadius: 12,
        overflow: "hidden",
        marginHorizontal: 16,
    },
    contentBody: {
        marginBottom: 16,
    },
    commentsWrapper: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    commentsContainer: {
        backgroundColor: "white",
        borderRadius: 12,
        overflow: "hidden",
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    commentsTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333",
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
    paragraphContainer: {
        marginBottom: 16,
    },
    mainContent: {
        flex: 1,
    },

    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: "#666",
    },
    errorContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    }, errorText: {
        fontSize: 16,
        color: "#d32f2f",
        textAlign: "center",
    }, bookmarkButton: {
        padding: 5,
    },
    feedbackContainer: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 12,
        marginTop: 4,
        marginBottom: 10,
    },
    feedbackText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '500',
    },
});

export default NewsView;
