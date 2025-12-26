import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    FlatList,
    Image,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet,
} from "react-native";
import { fetchAllSaveNews, saveNews, unsaveNews } from "@/src/services/APIs/API";
import { Colors } from "@/src/constants/Colors";
import { router } from "expo-router";
import { Header } from "@/src/components/Header";
import { Ionicons } from "@expo/vector-icons";

interface NewsItem {
    id: number | string;
    title: string;
    content?: string;
    thumbnail?: string;
    published_at?: string;
    url?: string;
    comments?: number;
    is_saved: boolean;
}

const SaveNews = () => {
    const [newsData, setNewsData] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const perPage = 10; // Số tin hiển thị mỗi trang

    useEffect(() => {
        loadNews(page);
    }, [page]);

    const loadNews = async (pageNumber = 1) => {
        try {
            setLoading(true);
            const response = await fetchAllSaveNews(pageNumber, perPage);
            const newsArr = response?.data?.news;

            // Lấy thông tin phân trang từ API response
            const pagination = response?.data?.pagination;
            console.log("SaveNews - Pagination info:", pagination); // Debug log

            if (response && response.success && Array.isArray(newsArr)) {
                const sorted = newsArr.sort(
                    (a, b) =>
                        new Date(b.published_at || 0).getTime() -
                        new Date(a.published_at || 0).getTime()
                );
                setNewsData(sorted);

                // Lấy tổng số trang từ pagination
                if (pagination) {
                    // Cập nhật trang hiện tại từ API
                    setPage(pagination.current_page);

                    // Tính toán tổng số trang từ tổng số tin và số tin mỗi trang
                    const calculatedTotalPages = Math.ceil(pagination.total / pagination.per_page);
                    setTotalPages(calculatedTotalPages || 1);
                    console.log("SaveNews - Tổng số trang:", calculatedTotalPages, "Trang hiện tại:", pagination.current_page);
                }
            } else {
                setError(response?.message || "Không thể tải tin tức đã lưu.");
            }
        } catch (err: any) {
            setError(err.message || "Lỗi khi tải tin tức đã lưu.");
        } finally {
            setLoading(false);
        }
    };

    const handleNewsPress = (item: NewsItem) => {
        router.push({
            pathname: "/NewsView",
            params: {
                id: item.id,
            },
        });
    };

    const handleSavePress = (item: NewsItem) => {
        if(!item.is_saved)
        saveNews(String(item.id));
        else {
            unsaveNews(String(item.id));
        }
        setNewsData((prev) =>
            prev.map((news) =>
                news.id === item.id ? { ...news, is_saved: !news.is_saved } : news
            )
        );
    };

    const renderNewsItem = ({ item }: { item: NewsItem }) => (
        <TouchableOpacity
            style={styles.newsItem}
            activeOpacity={0.8}
            onPress={() => handleNewsPress(item)}
        >
            <View style={styles.thumbnailContainer}>
                {item.thumbnail ? (
                    <Image
                        source={{ uri: item.thumbnail }}
                        defaultSource={require("@/src/assets/images/logo_ball.png")}
                        style={styles.newsImage}
                    />
                ) : (
                    <View style={[styles.newsImage, styles.imagePlaceholder]} />
                )}
                <TouchableOpacity
                    style={styles.saveButton}
                    onPress={(e) => {
                        e.stopPropagation();
                        handleSavePress(item);
                    }}
                >
                    <Ionicons
                        name={item.is_saved ? "bookmark" : "bookmark-outline"}
                        size={24}
                        color={item.is_saved ? "#FFD700" : "#FFFFFF"}
                        style={styles.saveIcon}
                    />
                </TouchableOpacity>
            </View>
            <View style={styles.contentWrapper}>
                <Text style={styles.newsTitle} numberOfLines={2}>
                    {item.title}
                </Text>
                {item.content && (
                    <Text style={styles.description} numberOfLines={3}>
                        {item.content}
                    </Text>
                )}
                <View style={styles.newsFooter}>
                    {item.published_at && (
                        <Text style={styles.date}>
                            {new Date(item.published_at).toLocaleDateString()}
                        </Text>
                    )}
                    {typeof item.comments === "number" && (
                        <Text style={styles.comments}>
                            {item.comments} bình luận
                        </Text>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.root}>
                <Header title="Tin tức đã lưu" showBack />
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.root}>
                <Header title="Tin tức đã lưu" showBack />
                <View style={styles.centerContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            </View>
        );
    }    // Hàm chuyển trang
    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    // Component hiển thị phân trang
    const renderPagination = () => {
        return (
            <View style={styles.paginationContainer}>
                <TouchableOpacity
                    style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
                    onPress={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                >
                    <Text style={styles.pageButtonText}>Trước</Text>
                </TouchableOpacity>

                <Text style={styles.pageInfo}>
                    Trang {page}/{totalPages}
                </Text>

                <TouchableOpacity
                    style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
                    onPress={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}
                >
                    <Text style={styles.pageButtonText}>Sau</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <View style={styles.root}>
            <Header title="Tin tức đã lưu" showBack />
            <View style={styles.container}>
                <FlatList
                    data={newsData}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderNewsItem}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                    refreshing={loading}
                    onRefresh={() => {
                        loadNews(1); // Luôn bắt đầu từ trang 1 khi làm mới
                    }}
                />
                {totalPages > 1 && renderPagination()}{/* Chỉ hiển thị phân trang khi có nhiều hơn 1 trang */}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: "#ffffff",
    },
    container: {
        flex: 1,
        padding: 16,
    },
    centerContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#ffffff",
    },
    paginationContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 20,
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: '#eeeeee',
    },
    pageButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        backgroundColor: Colors.primary,
        borderRadius: 4,
        minWidth: 80,
        alignItems: 'center',
    },
    pageButtonDisabled: {
        backgroundColor: '#cccccc',
    },
    pageButtonText: {
        color: '#ffffff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    pageInfo: {
        fontSize: 14,
        color: '#222222',
        fontWeight: '500',
    },
    header: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#23262d",
        marginBottom: 16,
    },
    listContainer: {
        paddingBottom: 16,
    },
    newsItem: {
        backgroundColor: "#ffffff",
        borderRadius: 8,
        padding: 12,
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 16,
        shadowColor: "rgba(0, 0, 0, 0.08)",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 1,
        shadowRadius: 8,
        elevation: 3,
    },
    thumbnailContainer: {
        position: "relative", // Create positioning context for absolute elements
        marginRight: 12,
    },
    newsImage: {
        width: 112,
        height: 117,
        borderRadius: 8,
    },
    imagePlaceholder: {
        backgroundColor: "#e9ecef",
        justifyContent: "center",
        alignItems: "center",
    },
    contentWrapper: {
        flex: 1,
        justifyContent: "flex-start",
    },
    newsTitle: {
        fontSize: 16,
        fontWeight: "400",
        color: "#000000",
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
    comments: {
        fontSize: 12,
        color: "#666",
    },
    newsFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 4,
    },
    errorText: {
        color: "red",
        fontSize: 16,
        textAlign: "center",
        padding: 16,
    },
    saveButton: {
        position: "absolute",
        top: 8,
        right: 8,
        backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent background for visibility
        borderRadius: 12,
        padding: 4,
    },
    saveIcon: {
        // Optional: Add shadow or other styles
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.3,
        shadowRadius: 1,
    },
});

export default SaveNews;
