import axios, { AxiosInstance, InternalAxiosRequestConfig } from "axios";
// import    from '@react-native-async-storage/async-storage';
import {
  Competition,
  CompetitionsApiResponse,
} from "@/src/interfaces/Competitions";
import { FixturesApiResponse } from "@/src/interfaces/Fixtures";
import SessionStorage from "react-native-session-storage";
import {
  CreateCommentRequest,
  CommentResponse,
} from "@/src/components/Comments";
import { Platform } from "react-native";

const API_BASE_URL = "http://192.168.31.175:8000";
// const MMKV = new MMKVStorage.Loader().initialize();
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  async (
    config: InternalAxiosRequestConfig
  ): Promise<InternalAxiosRequestConfig> => {
    try {
      const token = SessionStorage.getItem("@user_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.error(
        "Lỗi khi lấy token từ AsyncStorage hoặc thêm vào header:",
        e
      );
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const api = async <T = any>(
  endpoint: string,
  data?: any,
  method: "get" | "post" | "put" | "delete" = "post"
): Promise<T> => {
  try {
    const config: any = {
      method: method,
      url: `/api/${endpoint}`,
      data: data,
    };
    console.log(`Calling API ${method.toUpperCase()} ${endpoint} with data:`, data);
    console.log("API URL:", `${API_BASE_URL}/api/${endpoint}`);4

    if (data instanceof FormData) {
      config.data = data;
      config.headers = {
        ...config.headers,
        "Content-Type": "multipart/form-data",
      };
    }

    if (method === "get" && data) {
      config.params = data;
      delete config.data;
    }

    const response = await apiClient(config);
    return response.data;
  } catch (error: any) {
    console.error(
      `API Error calling 1 ${endpoint}:`,
      error.response?.data || error.message
    );
    if (error.response) {
      if (error.response.status === 401) {
        console.error("Token không hợp lệ hoặc đã hết hạn.");
        // Consider adding logic here to handle token expiration, like logging out the user
        // await AsyncStorage.removeItem('@user_token');
        // navigate to login screen
      }
      // throw new Error(error.response.data?.message || `Lỗi API: ${error.response.status}`);
    } else if (error.request) {
      // throw new Error('Không nhận được phản hồi từ server.');
      console.log("Không nhận được phản hồi từ server:", error);
    } else {
      // throw new Error('Lỗi khi thực hiện yêu cầu API.');
      console.log("Lỗi khi thực hiện yêu cầu API:", error);
    }
  }
};

// LOGOUT
export const logout = async (): Promise<any> => {
  return await api("logout", undefined, "post");
};

// Xử lý API đăng xuất
export const handleLogout = async (): Promise<{
  success: boolean;
  message: string;
  data: any;
}> => {
  try {
    const response = await logout();
    // Xóa token khỏi SessionStorage sau khi logout
    SessionStorage.removeItem("@user_token");
    return response;
  } catch (error) {
    // Đảm bảo token cũng bị xóa nếu có lỗi
    SessionStorage.removeItem("@user_token");
    return { success: false, message: "Đăng xuất thất bại", data: null };
  }
};

export const getCompetitions = async (
  page: number = 1
): Promise<CompetitionsApiResponse> => {
  return await api<CompetitionsApiResponse>("competitions", { page }, "get");
};

interface CompetitionDetailApiResponse {
  success: boolean;
  message: string | null;
  data: Competition;
}

export const getCompetitionDetail = async (
  id: string | number
): Promise<CompetitionDetailApiResponse> => {
  return await api<CompetitionDetailApiResponse>(
    `competitions/${id}`,
    undefined,
    "get"
  );
};

export const getFixturesByCompetition = async (
  competitionId: string | number,
  params: { dateFrom?: string; dateTo?: string } = {}
): Promise<FixturesApiResponse> => {
  const queryParams = { ...params, competition_id: competitionId };
  return await api<FixturesApiResponse>("fixtures", queryParams, "get");
};

export const getFixtureDetail = async (fixtureId: number) => {
  return await api(`fixtures/${fixtureId}`, {}, "get");
};

export const getFixtureLineup = async (fixtureId: number) => {
  return await api(`fixtures/lineup/${fixtureId}`, {}, "get");
};

// AREA
export const getAreaById = async (id: number | string) => {
  return await api(`areas/${id}`, {}, "get");
};

export const filterAreas = async (params: {
  parentArea?: string;
  page?: number;
}) => {
  return await api("areas", params, "get");
};

// FIXTURES
export const getFixtureById = async (fixtureId: number | string) => {
  return await api(`fixtures/${fixtureId}`, {}, "get");
};

export const getFixtures = async (params: {
  dateFrom?: string;
  dateTo?: string;
  teamName?: string;
}) => {
  return await api("fixtures", params, "get");
};
export const getFixturesLive = async () => {
  return await api("matches/live", {}, "get");
};

export const getUpcomingFixturesByTeam = async (
  teamId: number | string,
  limit: number = 5
) => {
  return await api(`fixtures/team/${teamId}/upcoming`, { limit }, "get");
};

export const getRecentFixturesByTeam = async (
  teamId: number | string,
  limit: number = 3
) => {
  return await api(`fixtures/team/${teamId}/recent`, { limit }, "get");
};
export const getTeamMatchesInCompetition = async (
  competitionId: number | string,
  teamId: number | string,
  dateFrom?: string,
  dateTo?: string
) => {
  const params: {
    competition_id: number | string;
    teamId: number | string;
    dateFrom?: string;
    dateTo?: string;
  } = {
    competition_id: competitionId,
    teamId: teamId,
  };

  if (dateFrom) params.dateFrom = dateFrom;
  if (dateTo) params.dateTo = dateTo;

  return await api("fixtures", params, "get");
};
export const getHeadToHead = async (fixtureId: number | string) => {
  return await api(`fixtures/head-to-head/${fixtureId}`, {}, "get");
};

export const predictFixture = async (fixtureId: number | string, data: any) => {
  return await api(`fixtures/predict/${fixtureId}`, data, "get");
};

export const syncFixtures = async () => {
  return await api("fixtures/sync", {}, "post");
};

export const syncFixturesV2 = async () => {
  return await api("fixtures/syncv2", {}, "post");
};

export const getFixtureLineupById = async (fixtureId: number | string) => {
  return await api(`fixtures/lineup/${fixtureId}`, {}, "get");
};

// TEAM
export const addFavoriteTeam = async (teamId: number | string) => {
  return await api(`teams/favorite/${teamId}`, {}, "post");
};

export const deleteFavoriteTeam = async (teamId: number | string) => {
  return await api(`teams/favorite/${teamId}`, {}, "post");
};

export const getTeams = async (params: {
  competition_id?: number | string;
  area_id?: number | string;
  name?: string;
}) => {
  return await api("teams", params, "get");
};

export const getTeamDetails = async (teamId: number | string) => {
  return await api(`teams/${teamId}`, {}, "get");
};

// STANDINGS

export const getStandings = async (params: {
  competition_id: number | string;
  team_id?: number | string;
  type?: string;
}) => {
  return await api("standings", params, "get");
};

// COMPETITIONS
export const getCompetitionsList = async (params?: { page?: number }) => {
  return await api("competitions", params, "get");
};

export const getCompetitionDetailById = async (id: number | string) => {
  return await api(`competitions/${id}`, {}, "get");
};

export const syncCompetitions = async () => {
  return await api("competitions/sync", {}, "post");
};

export const getCompetitionFavorite = async () => {
  return await api("favorite/competitions", {}, "get");
};
export const getTeamFavorite = async () => {
  return await api("teams/favorite", {}, "get");
};

export const addFavoriteCompetition = async (
  competitionId: number | string
) => {
  return await api(`competitions/favorite/${competitionId}`, {}, "post");
};

export const deleteFavoriteCompetition = async (
  competitionId: number | string
) => {
  return await api(`competitions/favorite/${competitionId}`, {}, "delete");
};

// NEWS
// export const scrapeNews = async (competitionId: number | string) => {
//   return await api(`scrape-articles/${competitionId}`, {}, 'get');
// };

export const fetchAllNews = async (page: number = 1, per_page: number = 5) => {
  return await api(`news?page=${page}&per_page=${per_page}`, {}, "get");
};

export const fetchAllSaveNews = async (
  page: number = 1,
  per_page: number = 10
) => {
  return await api(
    `news/saved/get?page=${page}&per_page=${per_page}`,
    {},
    "get"
  );
};

export const fetchNewsDetail = async (id: number) => {
  return await api("news/" + id, {}, "get");
};

export const saveNews = async (id: String) => {
  return await api("news/" + id + "/save", {}, "post");
};

export const unsaveNews = async (id: String) => {
  return await api("news/" + id + "/save", {}, "delete");
};

export const createComment = async (
  data: CreateCommentRequest
): Promise<CommentResponse> => {
  try {
    console.log("Creating comment with data:", data);
    const response = await api<CommentResponse>("comments", data, "post");
    console.log("Create comment response:", response);
    return response;
  } catch (error) {
    console.error("Create comment error:", error);
    throw error;
  }
};

export const updateComment = async (
  commentId: number,
  content: string
): Promise<CommentResponse> => {
  try {
    console.log(`Updating comment ${commentId} with content:`, content);
    const response = await api<CommentResponse>(`comments/${commentId}`, { content }, "put");
    console.log("Update comment response:", response);
    return response;
  } catch (error) {
    console.error("Update comment error:", error);
    throw error;
  }
};

export const deleteComment = async (
  commentId: number
): Promise<CommentResponse> => {
  try {
    console.log(`Deleting comment ${commentId}`);
    const response = await api<CommentResponse>(`comments/${commentId}`, {}, "delete");
    console.log("Delete comment response:", response);
    return response;
  } catch (error) {
    console.error("Delete comment error:", error);
    throw error;
  }
};

export const getNewsComments = async (
  newsId: string | number
): Promise<CommentResponse> => {
  try {
    console.log("Fetching comments for news:", newsId);
    const response = await api<CommentResponse>(
      `news/${newsId}/comments`,
      undefined,
      "get"
    );
    console.log("Get comments response:", response);
    return response;
  } catch (error) {
    console.error("Get comments error:", error);
    throw error;
  }
};

// BALANCE MANAGEMENT
export const depositBalance = async (amount: number, description: string) => {
  return await api("balance/deposit", { amount, description }, "post");
};

export const withdrawBalance = async (amount: number, description: string) => {
  return await api("balance/withdraw", { amount, description }, "post");
};

export const getBalance = async () => {
  return await api("balance", {}, "get");
};

export const getTransactionHistory = async (limit: number = 20) => {
  return await api("balance/transactions", { limit }, "get");
};

// BETTING
export const placeBet = async (data: any) => {
  return await api("betting/place-bet", data, "post");
};

export const getBettingHistory = async () => {
  return await api("betting/history", {}, "get");
};

export const processBetResults = async (fixtureId: number | string) => {
  return await api(`betting/process-results/${fixtureId}`, {}, "post");
};

// AI CHAT
export const aiChat = async (message: string) => {
  return await api("ai-chat", { message }, "post");
};

export interface ChatbotQueryResponse {
  query: string;
  request_id: string;
  response: string;
}

export const queryChatbot = async (
  query: string
): Promise<ChatbotQueryResponse> => {
  try {
    const res = await axios.post("http://3.1.100.34:5001/query", { query });
    return res.data;
  } catch (error: any) {
    console.error("Chatbot API error:", error.response?.data || error.message);
    throw error;
  }
};

// SYNC TEAM & PLAYER
export const syncTeamAndPlayer = async () => {
  return await api("teams/sync", {}, "get");
};

// SYNC SEASON
export const syncSeason = async () => {
  return await api("seasons/sync", {}, "get");
};

// NOTIFICATIONS
// Notification item interface
export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
  created_at: string;
  data: Record<string, any>;
  is_read: boolean;
}

interface GetNotificationsResponse {
  success: boolean;
  message: string;
  data: {
    notifications: {
      unread: NotificationItem[];
      read: NotificationItem[];
    };
  };
}

export const getNotifications = async (): Promise<GetNotificationsResponse> => {
  const token = SessionStorage.getItem("@user_token");
  if (!token) {
    return {
      success: true,
      message: "",
      data: { notifications: { unread: [], read: [] } },
    };
  }
  return await api<GetNotificationsResponse>("notifications", undefined, "get");
};

export const markNotificationAsRead = async (
  notificationId: number | string
): Promise<any> => {
  return await api(`notifications/markAsRead/${notificationId}`, {}, "post");
};

export interface GlobalSettings {
  team_news: boolean;
  match_reminders: boolean;
  competition_news: boolean;
  match_score: boolean;
}

export interface TeamSetting {
  team_id: number;
  team_news: boolean;
  match_reminders: boolean;
  match_score: boolean;
}

export interface GetNotificationPreferencesResponse {
  success: boolean;
  message: string | null;
  data: {
    global_settings: GlobalSettings;
    team_settings: TeamSetting[];
    competition_settings: any[];
  };
}

// Response for POST /notifications/preferences
export interface UpdateNotificationPreferencesResponse {
  success: boolean;
  message: string | null;
  data: {
    global_settings: GlobalSettings;
    team_settings: Record<string, TeamSetting>;
    competition_settings: any[];
  };
}

export const getNotificationPreferences =
  async (): Promise<GetNotificationPreferencesResponse> => {
    return await api<GetNotificationPreferencesResponse>(
      "notifications/preferences",
      undefined,
      "get"
    );
  };

export const updateNotificationPreferences = async (preferences: {
  global_settings: GlobalSettings;
  team_settings: TeamSetting[];
  competition_settings: any[];
}): Promise<UpdateNotificationPreferencesResponse> => {
  return await api<UpdateNotificationPreferencesResponse>(
    "notifications/preferences",
    preferences,
    "post"
  );
};

// PROFILE
export const getProfile = async (): Promise<any> => {
  return await api("profile", undefined, "get");
};

export const updateProfile = async (data: {
  name: string;
  phone: string;
  address: string;
  birth_date: string;
  avatar?: string;
  bio?: string;
}): Promise<any> => {
  const formData = new FormData();
  formData.append("name", data.name);
  formData.append("phone", data.phone);
  formData.append("address", data.address);
  formData.append("birth_date", data.birth_date);
  if (data.bio) {
    formData.append("bio", data.bio);
  }

  // Handle avatar file
  if (data.avatar) {
    // Extract file extension and determine MIME type
    const uri = data.avatar;
    const extension = uri.split(".").pop()?.toLowerCase();
    let mimeType: string;

    switch (extension) {
      case "jpg":
      case "jpeg":
        mimeType = "image/jpeg";
        break;
      case "png":
        mimeType = "image/png";
        break;
      case "gif":
        mimeType = "image/gif";
        break;
      default:
        throw new Error(
          "Unsupported image format. Please use JPG, PNG, or GIF."
        );
    }

    const fileName = `avatar_${Date.now()}.${extension}`;

    formData.append("avatar", {
      uri: Platform.OS === "android" ? uri : uri.replace("file://", ""), // Fix URI for iOS
      name: fileName,
      type: mimeType,
    } as any);

    console.log("FormData avatar:", { uri, name: fileName, type: mimeType }); // Debug
  }

  try {
    const response = await api("profile/update", formData, "post");
    return response;
  } catch (error: any) {
    console.error(
      "Update profile error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// VERIFY OTP
export const verifyOtp = async (data: {
  email: string;
  otp: string;
}): Promise<{ success: boolean; message: string; errors: any }> => {
  return await api<{ success: boolean; message: string; errors: any }>(
    "verify-otp",
    data,
    "post"
  );
};

// FORGOT PASSWORD: Bước 1
export const forgotPassword = async (
  email: string
): Promise<{
  success: boolean;
  message: string;
  data: {
    success: boolean;
    message: string;
    email: string;
  };
}> => {
  return await api<{
    success: boolean;
    message: string;
    data: {
      success: boolean;
      message: string;
      email: string;
    };
  }>("forgot-password", { email }, "post");
};

// VERIFY RESET PASSWORD OTP: Bước 2
export const verifyResetPasswordOtp = async (data: {
  email: string;
  otp: string;
}): Promise<{
  success: boolean;
  message: string;
  errors: any;
}> => {
  return await api<{
    success: boolean;
    message: string;
    errors: any;
  }>("verify-reset-password-otp", data, "post");
};

// RESET PASSWORD
export const resetPassword = async (data: {
  email: string;
  password: string;
  password_confirmation: string;
}): Promise<{
  success: boolean;
  message: string;
  errors: any;
}> => {
  return await api<{
    success: boolean;
    message: string;
    errors: any;
  }>("reset-password", data, "post");
};

// CHANGE PASSWORD
export const changePassword = async (data: {
  current_password: string;
  password: string;
  password_confirmation: string;
}): Promise<{
  success: boolean;
  message: string;
  errors: any;
}> => {
  return await api<{
    success: boolean;
    message: string;
    errors: any;
  }>("change-password", data, "post");
};
export const FixturePinnedStatus = async (id: number) => {
  return await api("fixtures/" + id + "/pin", {}, "post");
};

export const FixtureUnPinnedStatus = async (id: number) => {
  return await api("fixtures/" + id + "/pin", {}, "delete");
};

export const getTeamCompetitionStats = async (
  teamId: number | string,
  competitionId: number | string
) => {
  return await api(
    `teams/${teamId}/competitions/${competitionId}/stats`,
    {},
    "get"
  );
};

// SEARCH
export const searchAll = async (q: string) => {
  return await api("search", { q }, "get");
};
