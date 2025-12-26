import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  Keyboard,
  ScrollView,
} from "react-native";
import SessionStorage from "react-native-session-storage";
import { getNewsComments, createComment, updateComment, deleteComment, getProfile } from "@/src/services/APIs/API";

export interface User {
  id: number;
  name: string;
  email: string;
  fcm_token: string;
  created_at: string;
  updated_at: string;
}

export interface CommentType {
  id: number;
  content: string;
  created_at: string;
  user: {
    id: number;
    name: string;
    avatar: string | null;
  };
  replies: CommentType[];
}

export interface CreateCommentRequest {
  content: string;
  news_id: string | number;
  parent_id?: number;
}

export interface CommentResponse {
  success: boolean;
  message: string;
  data: {
    comments: CommentType[];
  };
}

interface CommentsProps {
  newsId: string;
}

const Comments: React.FC<CommentsProps> = ({ newsId }) => {
  const [comments, setComments] = useState<CommentType[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyContent, setReplyContent] = useState<{ [key: number]: string }>(
    {}
  );  const [editingComment, setEditingComment] = useState<number | null>(null);
  const [editContent, setEditContent] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<any>(null);  useEffect(() => {
    fetchComments();
    // Lấy thông tin người dùng hiện tại
    const fetchCurrentUser = async () => {
      try {
        const response = await getProfile();
        if (response.success) {
          setCurrentUser(response.data);
        }
      } catch (error) {
        console.error("Lỗi khi lấy thông tin người dùng:", error);
      }
    };

    fetchCurrentUser();
  }, [newsId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await getNewsComments(newsId);
      if (response.success && response.data.comments) {
        setComments(response.data.comments);
      } else {
        setComments([]);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Lỗi khi tải bình luận");
    } finally {
      setLoading(false);
    }
  };
  const handleSubmitComment = async (parentId?: number) => {
    const content = parentId
      ? replyContent[parentId]?.trim()
      : newComment.trim();
    if (!content) {
      Alert.alert("Lỗi", "Vui lòng nhập nội dung bình luận");
      return;
    }

    try {
      setSubmitting(true);
      const response = await createComment({
        content,
        news_id: newsId,
        parent_id: parentId,
      });

      if (response.success) {
        if (parentId) {
          setReplyContent({ ...replyContent, [parentId]: "" });
          setReplyingTo(null);
        } else {
          setNewComment("");
        }
        Keyboard.dismiss();
        fetchComments();
      } else {
        Alert.alert("Lỗi", response.message || "Không thể gửi bình luận");
      }
    } catch (err: any) {
      console.error(err);
      Alert.alert("Lỗi", err.message || "Không thể gửi bình luận");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditComment = async (commentId: number) => {
    if (!editContent.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập nội dung bình luận");
      return;
    }

    try {
      setSubmitting(true);
      const response = await updateComment(commentId, editContent);

      if (response.success) {
        setEditingComment(null);
        setEditContent("");
        Keyboard.dismiss();
        fetchComments();
      } else {
        Alert.alert("Lỗi", response.message || "Không thể cập nhật bình luận");
      }
    } catch (err: any) {
      console.error(err);
      Alert.alert("Lỗi", err.message || "Không thể cập nhật bình luận");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = (commentId: number) => {
    Alert.alert(
      "Xác nhận",
      "Bạn có chắc chắn muốn xóa bình luận này không?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            try {
              setIsDeleting(true);
              const response = await deleteComment(commentId);

              if (response.success) {
                fetchComments();
              } else {
                Alert.alert("Lỗi", response.message || "Không thể xóa bình luận");
              }
            } catch (err: any) {
              console.error(err);
              Alert.alert("Lỗi", err.message || "Không thể xóa bình luận");
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  };  const renderCommentItem = (comment: CommentType, level: number = 0) => {
    // Limit nesting to a maximum of 2 levels (0 = parent, 1 = first level replies)
    const canShowReplyOption = level < 1; // Only show reply option if we're at level 0 (parent comment)
    const canNestReplies = level < 1; // Only allow nesting replies if we're at level 0 (parent comment)    // Kiểm tra nếu người dùng hiện tại là tác giả của bình luận
    const isCommentAuthor = currentUser && comment.user && currentUser.id === comment.user.id;

    return (
      <View
        key={comment.id}
        style={[styles.commentItem, { marginLeft: level * 20 }]}
      >
        <View style={styles.commentHeader}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {comment.user?.name?.[0]?.toUpperCase() || "?"}
            </Text>
          </View>
          <View style={styles.commentInfo}>
            <Text style={styles.userName}>{comment.user?.name || "Ẩn danh"}</Text>
            {editingComment === comment.id ? (
              <View style={styles.editContainer}>
                <TextInput
                  style={styles.editInput}
                  value={editContent}
                  onChangeText={setEditContent}
                  multiline
                  autoFocus
                />
                <View style={styles.editActions}>
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => handleEditComment(comment.id)}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.editButtonText}>Lưu</Text>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => {
                      setEditingComment(null);
                      setEditContent("");
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Hủy</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <Text style={styles.commentContent}>{comment.content}</Text>
            )}
            <Text style={styles.timestamp}>
              {new Date(comment.created_at).toLocaleDateString("vi-VN", {
                hour: "2-digit",
                minute: "2-digit",
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}
            </Text>
          </View>
        </View>

        {!editingComment && (
          <View style={styles.commentActions}>
            {canShowReplyOption && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => setReplyingTo(comment.id)}
              >
                <Text style={styles.actionButtonText}>Trả lời</Text>
              </TouchableOpacity>
            )}

            {isCommentAuthor && (
              <>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => {
                    setEditingComment(comment.id);
                    setEditContent(comment.content);
                  }}
                >
                  <Text style={styles.actionButtonText}>Sửa</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDeleteComment(comment.id)}
                  disabled={isDeleting}
                >
                  <Text style={[styles.actionButtonText, styles.deleteText]}>
                    {isDeleting ? "Đang xóa..." : "Xóa"}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}

        {replyingTo === comment.id && (
          <View style={styles.replyInputContainer}>
            <TextInput
              style={[styles.input, { maxHeight: 80 }]}
              placeholder="Viết trả lời..."
              value={replyContent[comment.id] || ""}
              onChangeText={(text) =>
                setReplyContent({ ...replyContent, [comment.id]: text })
              }
              multiline
            />
            <TouchableOpacity
              style={[
                styles.submitButton,
                submitting && styles.submitButtonDisabled,
              ]}
              onPress={() => handleSubmitComment(comment.id)}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>Gửi</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {canNestReplies && comment.replies?.length > 0 && (
          <View style={styles.repliesContainer}>
            {comment.replies.map((reply) => renderCommentItem(reply, level + 1))}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Bình luận</Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1877F2" />
          </View>
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : comments.length === 0 ? (
          <Text style={styles.noCommentsText}>Chưa có bình luận nào</Text>
        ) : (
          comments.map((comment) => renderCommentItem(comment))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.inputWrapper}>
        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.input, { maxHeight: 80 }]}
            placeholder="Viết bình luận..."
            value={newComment}
            onChangeText={setNewComment}
            multiline
          />
          <TouchableOpacity
            style={[
              styles.submitButton,
              submitting && styles.submitButtonDisabled,
            ]}
            onPress={() => handleSubmitComment()}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Gửi</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0F2F5",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 16,
    color: "#1C2526",
    marginHorizontal: 16,
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 16,
  },
  inputWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    padding: 12,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F2F5",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 44,
  },
  replyInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F2F5",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 8,
    marginLeft: 44,
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 8,
    paddingHorizontal: 8,
    maxHeight: 80,
    minHeight: 36,
  },
  submitButton: {
    backgroundColor: "#1877F2",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginLeft: 8,
    minWidth: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonDisabled: {
    backgroundColor: "#ccc",
  },
  submitButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  commentItem: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  commentHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  avatarContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#1877F2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  avatarText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  commentInfo: {
    flex: 1,
  },
  userName: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#1C2526",
  },
  commentContent: {
    fontSize: 14,
    color: "#1C2526",
    marginVertical: 4,
  },
  timestamp: {
    fontSize: 12,
    color: "#65676B",
  },  commentActions: {
    marginTop: 8,
    marginLeft: 44,
    flexDirection: "row",
    alignItems: "center",
  },
  replyButton: {
    color: "#65676B",
    fontSize: 12,
    fontWeight: "500",
  },repliesContainer: {
    marginTop: 8,
    borderLeftWidth: 2,
    borderLeftColor: "#ddd",
    paddingLeft: 8,
  },
  errorText: {
    color: "red",
    textAlign: "center",
    marginTop: 8,
  },
  loadingContainer: {
    padding: 20,
    alignItems: "center",
  },
  noCommentsText: {
    textAlign: "center",
    color: "#65676B",
    fontSize: 14,
    marginTop: 16,
    fontStyle: "italic",
  },
  editContainer: {
    backgroundColor: "#F0F2F5",
    borderRadius: 8,
    padding: 8,
    marginVertical: 4,
  },
  editInput: {
    fontSize: 14,
    paddingVertical: 8,
    minHeight: 60,
    color: "#1C2526",
  },
  editActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
  },
  editButton: {
    backgroundColor: "#1877F2",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    marginLeft: 8,
  },
  editButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },
  cancelButton: {
    backgroundColor: "#F0F2F5",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#CCD0D5",
    marginLeft: 8,
  },
  cancelButtonText: {
    color: "#1C2526",
    fontSize: 12,
  },
  actionButton: {
    marginRight: 12,
  },
  actionButtonText: {
    color: "#65676B",
    fontSize: 12,
    fontWeight: "500",
  },
  deleteText: {
    color: "#E41E3F",
  },
});

export default Comments;
