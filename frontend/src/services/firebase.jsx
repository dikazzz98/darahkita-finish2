import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { getAnalytics } from 'firebase/analytics';

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const messaging = getMessaging(app);

class FirebaseService {
  constructor() {
    this.messaging = messaging;
    this.analytics = analytics;
    this.notificationPermission = false;
  }

  // Request notification permission
  async requestNotificationPermission() {
    try {
      const permission = await Notification.requestPermission();
      this.notificationPermission = permission === 'granted';
      
      if (this.notificationPermission) {
        console.log('✅ Notification permission granted');
        await this.getFCMToken();
      } else {
        console.warn('⚠️ Notification permission denied');
      }
      
      return this.notificationPermission;
    } catch (error) {
      console.error('❌ Error requesting notification permission:', error);
      return false;
    }
  }

  // Get FCM token
  async getFCMToken() {
    try {
      const currentToken = await getToken(this.messaging, {
        vapidKey: process.env.REACT_APP_FIREBASE_VAPID_KEY
      });
      
      if (currentToken) {
        console.log('✅ FCM token obtained');
        return currentToken;
      } else {
        console.warn('⚠️ No registration token available');
        return null;
      }
    } catch (error) {
      console.error('❌ Error getting FCM token:', error);
      return null;
    }
  }

  // Listen for messages when app is in foreground
  onMessageListener() {
    return new Promise((resolve) => {
      onMessage(this.messaging, (payload) => {
        console.log('📨 Message received in foreground:', payload);
        resolve(payload);
      });
    });
  }

  // Show local notification
  showLocalNotification(title, options = {}) {
    if (!this.notificationPermission) {
      console.warn('⚠️ Notification permission not granted');
      return;
    }

    const defaultOptions = {
      body: '',
      icon: '/logo192.png',
      badge: '/badge.png',
      vibrate: [200, 100, 200],
      sound: '/notification.mp3',
      ...options
    };

    try {
      const notification = new Notification(title, defaultOptions);
      
      notification.onclick = (event) => {
        event.preventDefault();
        window.focus();
        notification.close();
      };
      
      return notification;
    } catch (error) {
      console.error('❌ Error showing notification:', error);
    }
  }

  // Log analytics event
  logEvent(eventName, eventParams = {}) {
    try {
      this.analytics.logEvent(eventName, eventParams);
      console.log(`📊 Analytics event logged: ${eventName}`);
    } catch (error) {
      console.error('❌ Error logging analytics event:', error);
    }
  }

  // Set user properties for analytics
  setUserProperties(properties) {
    try {
      this.analytics.setUserProperties(properties);
      console.log('📊 User properties set:', properties);
    } catch (error) {
      console.error('❌ Error setting user properties:', error);
    }
  }

  // Track screen view
  trackScreen(screenName) {
    try {
      this.analytics.logEvent('screen_view', {
        screen_name: screenName
      });
      console.log(`📊 Screen viewed: ${screenName}`);
    } catch (error) {
      console.error('❌ Error tracking screen:', error);
    }
  }

  // Track user engagement
  trackEngagement(action, label, value) {
    try {
      this.analytics.logEvent('user_engagement', {
        action,
        label,
        value
      });
      console.log(`📊 User engagement tracked: ${action}`);
    } catch (error) {
      console.error('❌ Error tracking engagement:', error);
    }
  }

  // Track donation event
  trackDonation(donorId, bloodType, quantity) {
    this.logEvent('donation_completed', {
      donor_id: donorId,
      blood_type: bloodType,
      quantity: quantity,
      timestamp: new Date().toISOString()
    });
  }

  // Track blood request
  trackBloodRequest(requestId, bloodType, urgency, location) {
    this.logEvent('blood_request_created', {
      request_id: requestId,
      blood_type: bloodType,
      urgency: urgency,
      location: location,
      timestamp: new Date().toISOString()
    });
  }

  // Track emergency alert
  trackEmergencyAlert(alertId, bloodType, location) {
    this.logEvent('emergency_alert_sent', {
      alert_id: alertId,
      blood_type: bloodType,
      location: location,
      timestamp: new Date().toISOString()
    });
  }

  // Track user registration
  trackUserRegistration(userId, role) {
    this.logEvent('user_registered', {
      user_id: userId,
      role: role,
      timestamp: new Date().toISOString()
    });
  }

  // Track login
  trackLogin(userId, method) {
    this.logEvent('user_login', {
      user_id: userId,
      method: method,
      timestamp: new Date().toISOString()
    });
  }

  // Track search
  trackSearch(query, filters, resultsCount) {
    this.logEvent('search_performed', {
      query: query,
      filters: JSON.stringify(filters),
      results_count: resultsCount,
      timestamp: new Date().toISOString()
    });
  }

  // Track feature usage
  trackFeatureUsage(feature, action) {
    this.logEvent('feature_used', {
      feature: feature,
      action: action,
      timestamp: new Date().toISOString()
    });
  }

  // Track error
  trackError(errorType, errorMessage, componentStack) {
    this.logEvent('error_occurred', {
      error_type: errorType,
      error_message: errorMessage,
      component_stack: componentStack,
      timestamp: new Date().toISOString()
    });
  }

  // Track performance
  trackPerformance(metric, value, page) {
    this.logEvent('performance_metric', {
      metric: metric,
      value: value,
      page: page,
      timestamp: new Date().toISOString()
    });
  }
}

// Create singleton instance
const firebaseService = new FirebaseService();

export default firebaseService;