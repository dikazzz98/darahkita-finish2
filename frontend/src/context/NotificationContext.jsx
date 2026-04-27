import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import websocketService from '../services/websocket';
import pushNotificationService from '../services/pushNotification';
import analyticsService from '../services/analytics';

// Create context
const NotificationContext = createContext(null);

// Custom hook to use notification context
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

// Notification Provider component
export const NotificationProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [permission, setPermission] = useState('default');

  // Load notifications
  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    try {
      const response = await axios.get('/api/notifications');
      setNotifications(response.data);
      updateUnreadCount(response.data);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Update unread count
  const updateUnreadCount = (notifList = notifications) => {
    const count = notifList.filter(n => !n.read).length;
    setUnreadCount(count);
  };

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      await axios.post(`/api/notifications/${notificationId}/read`);
      
      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId ? { ...n, read: true } : n
        )
      );
      
      updateUnreadCount();
      
      // Track event
      analyticsService.trackNotification(notificationId, 'read');
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      await axios.post('/api/notifications/read-all');
      
      setNotifications(prev =>
        prev.map(n => ({ ...n, read: true }))
      );
      
      setUnreadCount(0);
      
      // Track event
      analyticsService.trackEvent('notifications_mark_all_read');
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  // Delete notification
  const deleteNotification = async (notificationId) => {
    try {
      await axios.delete(`/api/notifications/${notificationId}`);
      
      setNotifications(prev =>
        prev.filter(n => n.id !== notificationId)
      );
      
      updateUnreadCount();
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  // Clear all notifications
  const clearAll = async () => {
    try {
      await axios.delete('/api/notifications');
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  };

  // Request notification permission
  const requestPermission = async () => {
    try {
      const result = await pushNotificationService.requestPermission();
      setPermission(result.granted ? 'granted' : 'denied');
      
      if (result.granted) {
        // Track event
        analyticsService.trackEvent('notifications_permission_granted');
      }
      
      return result;
    } catch (error) {
      console.error('Error requesting permission:', error);
      return { granted: false, error: error.message };
    }
  };

  // Show local notification
  const showNotification = (title, options = {}) => {
    return pushNotificationService.showNotification(title, options);
  };

  // Send notification (to server)
  const sendNotification = async (userId, notification) => {
    try {
      const response = await axios.post('/api/notifications/send', {
        userId,
        notification
      });
      
      return response.data;
    } catch (error) {
      console.error('Error sending notification:', error);
      throw error;
    }
  };

  // Broadcast notification
  const broadcastNotification = async (notification, roles = []) => {
    try {
      const response = await axios.post('/api/notifications/broadcast', {
        notification,
        roles
      });
      
      return response.data;
    } catch (error) {
      console.error('Error broadcasting notification:', error);
      throw error;
    }
  };

  // Handle WebSocket notifications
  useEffect(() => {
    if (!isAuthenticated) return;

    // Listen for new notifications
    const handleNewNotification = (data) => {
      setNotifications(prev => [data.notification, ...prev]);
      setUnreadCount(prev => prev + 1);
      
      // Show push notification
      if (permission === 'granted') {
        pushNotificationService.showNotification(
          data.notification.title,
          {
            body: data.notification.message,
            icon: data.notification.icon,
            data: data.notification.data
          }
        );
      }
      
      // Track event
      analyticsService.trackEvent('notification_received', {
        type: data.notification.type
      });
    };

    // Listen for notification read
    const handleNotificationRead = (data) => {
      setNotifications(prev =>
        prev.map(n =>
          n.id === data.notificationId ? { ...n, read: true } : n
        )
      );
      updateUnreadCount();
    };

    // Register WebSocket handlers
    websocketService.on('notification:new', handleNewNotification);
    websocketService.on('notification:read', handleNotificationRead);

    return () => {
      websocketService.off('notification:new', handleNewNotification);
      websocketService.off('notification:read', handleNotificationRead);
    };
  }, [isAuthenticated, permission]);

  // Load notifications on mount
  useEffect(() => {
    if (isAuthenticated) {
      loadNotifications();
    }
  }, [isAuthenticated, loadNotifications]);

  // Context value
  const value = {
    notifications,
    unreadCount,
    loading,
    permission,
    loadNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    requestPermission,
    showNotification,
    sendNotification,
    broadcastNotification
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationContext;