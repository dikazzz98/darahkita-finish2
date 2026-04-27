import axios from 'axios';

// Base API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Request interceptor untuk menambahkan token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request di development
    if (process.env.NODE_ENV === 'development') {
      console.log('🚀 Request:', {
        method: config.method,
        url: config.url,
        data: config.data,
        headers: config.headers
      });
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor untuk handle error
api.interceptors.response.use(
  (response) => {
    // Log response di development
    if (process.env.NODE_ENV === 'development') {
      console.log('✅ Response:', {
        status: response.status,
        data: response.data
      });
    }
    return response;
  },
  (error) => {
    // Handle specific error status
    if (error.response) {
      console.error('❌ Response Error:', {
        status: error.response.status,
        data: error.response.data,
        headers: error.response.headers
      });

      // Handle 401 Unauthorized
      if (error.response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }

      // Handle 403 Forbidden
      if (error.response.status === 403) {
        // Redirect to forbidden page or show message
        console.error('Akses ditolak');
      }

      // Handle 404 Not Found
      if (error.response.status === 404) {
        console.error('Resource tidak ditemukan');
      }

      // Handle 500 Internal Server Error
      if (error.response.status >= 500) {
        console.error('Server error');
      }
    } else if (error.request) {
      // Request dibuat tapi tidak ada response
      console.error('❌ No Response:', error.request);
    } else {
      // Error saat setup request
      console.error('❌ Error:', error.message);
    }

    return Promise.reject(error);
  }
);

// Auth Services
export const authService = {
  // Login user
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Login failed' };
    }
  },

  // Register user
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Registration failed' };
    }
  },

  // Logout user
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Forgot password
  forgotPassword: async (email) => {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to send reset email' };
    }
  },

  // Reset password
  resetPassword: async (token, password) => {
    try {
      const response = await api.post('/auth/reset-password', { token, password });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to reset password' };
    }
  },

  // Verify email
  verifyEmail: async (token) => {
    try {
      const response = await api.get(`/auth/verify-email/${token}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to verify email' };
    }
  },

  // Change password
  changePassword: async (currentPassword, newPassword) => {
    try {
      const response = await api.post('/auth/change-password', {
        currentPassword,
        newPassword
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to change password' };
    }
  },

  // Refresh token
  refreshToken: async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      const response = await api.post('/auth/refresh-token', { refreshToken });
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
      }
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to refresh token' };
    }
  }
};

// User Services
export const userService = {
  // Get user profile
  getProfile: async () => {
    try {
      const response = await api.get('/users/profile');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get profile' };
    }
  },

  // Update user profile
  updateProfile: async (profileData) => {
    try {
      const response = await api.put('/users/profile', profileData);
      if (response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update profile' };
    }
  },

  // Upload avatar
  uploadAvatar: async (file) => {
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const response = await api.post('/users/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to upload avatar' };
    }
  },

  // Get user by ID
  getUserById: async (userId) => {
    try {
      const response = await api.get(`/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get user' };
    }
  },

  // Get all users (admin only)
  getUsers: async (params = {}) => {
    try {
      const response = await api.get('/users', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get users' };
    }
  },

  // Update user role (admin only)
  updateUserRole: async (userId, role) => {
    try {
      const response = await api.put(`/users/${userId}/role`, { role });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update user role' };
    }
  },

  // Delete user (admin only)
  deleteUser: async (userId) => {
    try {
      const response = await api.delete(`/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete user' };
    }
  },

  // Verify user (admin only)
  verifyUser: async (userId) => {
    try {
      const response = await api.post(`/users/${userId}/verify`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to verify user' };
    }
  },

  // Get donor statistics
  getDonorStats: async (userId) => {
    try {
      const response = await api.get(`/users/${userId}/donor-stats`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get donor stats' };
    }
  }
};

// Blood Stock Services
export const bloodStockService = {
  // Get blood stock by city
  getStockByCity: async (city) => {
    try {
      const response = await api.get(`/blood-stock/${city}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get blood stock' };
    }
  },

  // Get blood stock by hospital
  getStockByHospital: async (hospitalId) => {
    try {
      const response = await api.get(`/blood-stock/hospital/${hospitalId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get blood stock' };
    }
  },

  // Get all blood stock
  getAllStock: async (params = {}) => {
    try {
      const response = await api.get('/blood-stock', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get blood stock' };
    }
  },

  // Update blood stock (PMI only)
  updateStock: async (stockData) => {
    try {
      const response = await api.put('/blood-stock', stockData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update blood stock' };
    }
  },

  // Get stock history
  getStockHistory: async (hospitalId, params = {}) => {
    try {
      const response = await api.get(`/blood-stock/${hospitalId}/history`, { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get stock history' };
    }
  },

  // Get stock alerts
  getStockAlerts: async () => {
    try {
      const response = await api.get('/blood-stock/alerts');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get stock alerts' };
    }
  },

  // Get stock forecast
  getStockForecast: async (hospitalId, bloodType) => {
    try {
      const response = await api.get(`/blood-stock/${hospitalId}/forecast/${bloodType}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get stock forecast' };
    }
  }
};

// Donation Request Services
export const donationService = {
  // Create donation request
  createRequest: async (requestData) => {
    try {
      const response = await api.post('/donation-requests', requestData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to create request' };
    }
  },

  // Get donation requests
  getRequests: async (params = {}) => {
    try {
      const response = await api.get('/donation-requests', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get requests' };
    }
  },

  // Get donation request by ID
  getRequestById: async (requestId) => {
    try {
      const response = await api.get(`/donation-requests/${requestId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get request' };
    }
  },

  // Update donation request
  updateRequest: async (requestId, requestData) => {
    try {
      const response = await api.put(`/donation-requests/${requestId}`, requestData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update request' };
    }
  },

  // Cancel donation request
  cancelRequest: async (requestId) => {
    try {
      const response = await api.post(`/donation-requests/${requestId}/cancel`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to cancel request' };
    }
  },

  // Respond to donation request
  respondToRequest: async (requestId) => {
    try {
      const response = await api.post(`/donation-requests/${requestId}/respond`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to respond to request' };
    }
  },

  // Search nearby hospitals for blood request
  searchHospitals: async (location, bloodType, radius = 50) => {
    try {
      const response = await api.post('/donation-requests/search-hospitals', {
        latitude: location.lat,
        longitude: location.lng,
        bloodType,
        radius
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to search hospitals' };
    }
  },

  // Get potential donors for request
  getPotentialDonors: async (requestId) => {
    try {
      const response = await api.get(`/donation-requests/${requestId}/potential-donors`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get potential donors' };
    }
  },

  // Get user's donation history
  getUserDonations: async (userId) => {
    try {
      const response = await api.get(`/users/${userId}/donations`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get donation history' };
    }
  }
};

// Hospital Services
export const hospitalService = {
  // Get all hospitals
  getHospitals: async (params = {}) => {
    try {
      const response = await api.get('/hospitals', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get hospitals' };
    }
  },

  // Get hospital by ID
  getHospitalById: async (hospitalId) => {
    try {
      const response = await api.get(`/hospitals/${hospitalId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get hospital' };
    }
  },

  // Search nearby hospitals
  searchNearbyHospitals: async (location, radius = 50) => {
    try {
      const response = await api.post('/hospitals/nearby', {
        latitude: location.lat,
        longitude: location.lng,
        radius
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to search hospitals' };
    }
  },

  // Get hospital blood stock
  getHospitalStock: async (hospitalId) => {
    try {
      const response = await api.get(`/hospitals/${hospitalId}/blood-stock`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get hospital stock' };
    }
  },

  // Add hospital (admin only)
  addHospital: async (hospitalData) => {
    try {
      const response = await api.post('/hospitals', hospitalData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to add hospital' };
    }
  },

  // Update hospital (admin only)
  updateHospital: async (hospitalId, hospitalData) => {
    try {
      const response = await api.put(`/hospitals/${hospitalId}`, hospitalData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update hospital' };
    }
  },

  // Delete hospital (admin only)
  deleteHospital: async (hospitalId) => {
    try {
      const response = await api.delete(`/hospitals/${hospitalId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete hospital' };
    }
  }
};

// News Services
export const newsService = {
  // Get all news
  getNews: async (params = {}) => {
    try {
      const response = await api.get('/news', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get news' };
    }
  },

  // Get news by ID
  getNewsById: async (newsId) => {
    try {
      const response = await api.get(`/news/${newsId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get news' };
    }
  },

  // Get featured news
  getFeaturedNews: async () => {
    try {
      const response = await api.get('/news/featured');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get featured news' };
    }
  },

  // Create news (admin/PMI only)
  createNews: async (newsData) => {
    try {
      const response = await api.post('/news', newsData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to create news' };
    }
  },

  // Update news (admin/PMI only)
  updateNews: async (newsId, newsData) => {
    try {
      const response = await api.put(`/news/${newsId}`, newsData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update news' };
    }
  },

  // Delete news (admin/PMI only)
  deleteNews: async (newsId) => {
    try {
      const response = await api.delete(`/news/${newsId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete news' };
    }
  },

  // Like news
  likeNews: async (newsId) => {
    try {
      const response = await api.post(`/news/${newsId}/like`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to like news' };
    }
  },

  // Comment on news
  commentOnNews: async (newsId, comment) => {
    try {
      const response = await api.post(`/news/${newsId}/comment`, { comment });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to comment' };
    }
  },

  // Get news comments
  getNewsComments: async (newsId) => {
    try {
      const response = await api.get(`/news/${newsId}/comments`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get comments' };
    }
  }
};

// Notification Services
export const notificationService = {
  // Get user notifications
  getNotifications: async (params = {}) => {
    try {
      const response = await api.get('/notifications', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get notifications' };
    }
  },

  // Mark notification as read
  markAsRead: async (notificationId) => {
    try {
      const response = await api.post(`/notifications/${notificationId}/read`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to mark notification' };
    }
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    try {
      const response = await api.post('/notifications/read-all');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to mark all notifications' };
    }
  },

  // Delete notification
  deleteNotification: async (notificationId) => {
    try {
      const response = await api.delete(`/notifications/${notificationId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete notification' };
    }
  },

  // Get unread count
  getUnreadCount: async () => {
    try {
      const response = await api.get('/notifications/unread-count');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get unread count' };
    }
  },

  // Subscribe to push notifications
  subscribeToPush: async (subscription) => {
    try {
      const response = await api.post('/notifications/subscribe', subscription);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to subscribe' };
    }
  },

  // Unsubscribe from push notifications
  unsubscribeFromPush: async () => {
    try {
      const response = await api.post('/notifications/unsubscribe');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to unsubscribe' };
    }
  }
};

// Chatbot Services
export const chatbotService = {
  // Send message to chatbot
  sendMessage: async (message, userId = null) => {
    try {
      const response = await api.post('/chatbot', { message, userId });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to send message' };
    }
  },

  // Get chat history
  getChatHistory: async (userId) => {
    try {
      const response = await api.get(`/chatbot/history/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get chat history' };
    }
  },

  // Clear chat history
  clearChatHistory: async (userId) => {
    try {
      const response = await api.delete(`/chatbot/history/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to clear history' };
    }
  },

  // Get chatbot FAQ
  getFAQ: async () => {
    try {
      const response = await api.get('/chatbot/faq');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get FAQ' };
    }
  },

  // Rate chatbot response
  rateResponse: async (conversationId, rating) => {
    try {
      const response = await api.post(`/chatbot/${conversationId}/rate`, { rating });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to rate response' };
    }
  }
};

// PMI Services
export const pmiService = {
  // Get all PMI branches
  getBranches: async (params = {}) => {
    try {
      const response = await api.get('/pmi/branches', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get PMI branches' };
    }
  },

  // Get PMI branch by ID
  getBranchById: async (branchId) => {
    try {
      const response = await api.get(`/pmi/branches/${branchId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get PMI branch' };
    }
  },

  // Search nearby PMI branches
  searchNearbyBranches: async (location, radius = 50) => {
    try {
      const response = await api.post('/pmi/branches/nearby', {
        latitude: location.lat,
        longitude: location.lng,
        radius
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to search branches' };
    }
  },

  // Get mobile donation schedule
  getMobileSchedule: async (city) => {
    try {
      const response = await api.get(`/pmi/mobile-schedule/${city}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get mobile schedule' };
    }
  },

  // Get PMI events
  getEvents: async (params = {}) => {
    try {
      const response = await api.get('/pmi/events', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get events' };
    }
  },

  // Register for PMI event
  registerForEvent: async (eventId) => {
    try {
      const response = await api.post(`/pmi/events/${eventId}/register`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to register for event' };
    }
  }
};

// Rhesus Negatif Community Services
export const rhesusService = {
  // Get community statistics
  getCommunityStats: async () => {
    try {
      const response = await api.get('/rhesus-negatif/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get community stats' };
    }
  },

  // Join community
  joinCommunity: async (userData) => {
    try {
      const response = await api.post('/rhesus-negatif/join', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to join community' };
    }
  },

  // Get emergency contacts
  getEmergencyContacts: async (city) => {
    try {
      const response = await api.get(`/rhesus-negatif/emergency-contacts/${city}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get emergency contacts' };
    }
  },

  // Send emergency alert
  sendEmergencyAlert: async (alertData) => {
    try {
      const response = await api.post('/rhesus-negatif/emergency-alert', alertData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to send emergency alert' };
    }
  },

  // Get community members
  getCommunityMembers: async (params = {}) => {
    try {
      const response = await api.get('/rhesus-negatif/members', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get community members' };
    }
  },

  // Get community events
  getCommunityEvents: async () => {
    try {
      const response = await api.get('/rhesus-negatif/events');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get community events' };
    }
  }
};

// Dashboard Services
export const dashboardService = {
  // Get dashboard statistics
  getStats: async () => {
    try {
      const response = await api.get('/dashboard/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get dashboard stats' };
    }
  },

  // Get activity timeline
  getActivityTimeline: async () => {
    try {
      const response = await api.get('/dashboard/timeline');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get timeline' };
    }
  },

  // Get charts data
  getChartsData: async () => {
    try {
      const response = await api.get('/dashboard/charts');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get charts data' };
    }
  },

  // Get recent activities
  getRecentActivities: async () => {
    try {
      const response = await api.get('/dashboard/recent-activities');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get recent activities' };
    }
  },

  // Get top donors
  getTopDonors: async () => {
    try {
      const response = await api.get('/dashboard/top-donors');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get top donors' };
    }
  }
};

// Export default api instance
export default api;