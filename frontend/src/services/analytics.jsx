class AnalyticsService {
  constructor() {
    this.events = [];
    this.userId = null;
    this.sessionId = this.generateSessionId();
    this.isEnabled = true;
    this.batchSize = 10;
    this.batchInterval = 30000; // 30 seconds
    this.init();
  }

  // Initialize analytics
  init() {
    // Start batch processor
    setInterval(() => this.flush(), this.batchInterval);

    // Track page views
    this.trackPageView();

    // Track session start
    this.trackEvent('session_start', {
      sessionId: this.sessionId,
      timestamp: new Date().toISOString()
    });

    // Track when user leaves
    window.addEventListener('beforeunload', () => {
      this.trackEvent('session_end', {
        sessionId: this.sessionId,
        duration: this.getSessionDuration(),
        eventsCount: this.events.length
      });
      this.flush(true); // Force flush
    });
  }

  // Set user ID
  setUser(userId, userData = {}) {
    this.userId = userId;
    this.trackEvent('user_identify', {
      userId,
      ...userData,
      timestamp: new Date().toISOString()
    });
  }

  // Clear user data
  clearUser() {
    this.userId = null;
  }

  // Enable/disable analytics
  setEnabled(enabled) {
    this.isEnabled = enabled;
  }

  // Track page view
  trackPageView(path = window.location.pathname) {
    if (!this.isEnabled) return;

    this.trackEvent('page_view', {
      path,
      title: document.title,
      referrer: document.referrer,
      url: window.location.href,
      timestamp: new Date().toISOString()
    });
  }

  // Track event
  trackEvent(eventName, properties = {}) {
    if (!this.isEnabled) return;

    const event = {
      event: eventName,
      properties: {
        ...properties,
        url: window.location.href,
        path: window.location.pathname
      },
      user: this.userId,
      session: this.sessionId,
      timestamp: new Date().toISOString(),
      device: this.getDeviceInfo()
    };

    this.events.push(event);

    // Auto-flush if batch size reached
    if (this.events.length >= this.batchSize) {
      this.flush();
    }
  }

  // Track user action
  trackAction(action, category, label = null, value = null) {
    this.trackEvent('user_action', {
      action,
      category,
      label,
      value
    });
  }

  // Track click
  trackClick(element, category = null) {
    this.trackEvent('click', {
      element: element.tagName,
      id: element.id,
      class: element.className,
      text: element.textContent?.substring(0, 100),
      category
    });
  }

  // Track form submission
  trackForm(formName, formData = {}) {
    this.trackEvent('form_submit', {
      formName,
      fields: Object.keys(formData).length,
      timestamp: new Date().toISOString()
    });
  }

  // Track error
  trackError(error, context = {}) {
    this.trackEvent('error', {
      message: error.message,
      stack: error.stack,
      ...context
    });
  }

  // Track performance
  trackPerformance(metric, value, page = window.location.pathname) {
    this.trackEvent('performance', {
      metric,
      value,
      page,
      unit: this.getMetricUnit(metric)
    });
  }

  // Track search
  trackSearch(query, resultsCount, filters = {}) {
    this.trackEvent('search', {
      query,
      resultsCount,
      filters: JSON.stringify(filters),
      timestamp: new Date().toISOString()
    });
  }

  // Track donation
  trackDonation(donorId, bloodType, quantity, location) {
    this.trackEvent('donation', {
      donorId,
      bloodType,
      quantity,
      location
    });
  }

  // Track blood request
  trackBloodRequest(requestId, bloodType, urgency, location) {
    this.trackEvent('blood_request', {
      requestId,
      bloodType,
      urgency,
      location
    });
  }

  // Track emergency alert
  trackEmergencyAlert(alertId, bloodType, location) {
    this.trackEvent('emergency_alert', {
      alertId,
      bloodType,
      location
    });
  }

  // Track user registration
  trackRegistration(userId, role, method) {
    this.trackEvent('registration', {
      userId,
      role,
      method
    });
  }

  // Track login
  trackLogin(userId, method) {
    this.trackEvent('login', {
      userId,
      method
    });
  }

  // Track logout
  trackLogout() {
    this.trackEvent('logout', {
      userId: this.userId
    });
    this.clearUser();
  }

  // Track feature usage
  trackFeature(feature, action, details = {}) {
    this.trackEvent('feature_usage', {
      feature,
      action,
      ...details
    });
  }

  // Track notification interaction
  trackNotification(notificationId, action) {
    this.trackEvent('notification', {
      notificationId,
      action
    });
  }

  // Track share
  trackShare(contentType, contentId, platform) {
    this.trackEvent('share', {
      contentType,
      contentId,
      platform
    });
  }

  // Get device info
  getDeviceInfo() {
    return {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      screenWidth: window.screen.width,
      screenHeight: window.screen.height,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      pixelRatio: window.devicePixelRatio,
      online: navigator.onLine,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    };
  }

  // Get metric unit
  getMetricUnit(metric) {
    const units = {
      'pageLoad': 'ms',
      'apiResponse': 'ms',
      'renderTime': 'ms',
      'interactionTime': 'ms',
      'memory': 'MB',
      'fps': 'fps'
    };
    return units[metric] || '';
  }

  // Generate session ID
  generateSessionId() {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Get session duration
  getSessionDuration() {
    const sessionStart = parseInt(this.sessionId.split('_')[1]);
    return Date.now() - sessionStart;
  }

  // Flush events to server
  async flush(force = false) {
    if (this.events.length === 0) return;

    const eventsToSend = [...this.events];
    this.events = [];

    if (!force) {
      // Store in localStorage as backup
      this.backupEvents(eventsToSend);
    }

    try {
      const response = await fetch('/api/analytics/track', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          events: eventsToSend,
          sessionId: this.sessionId,
          userId: this.userId
        }),
        keepalive: force // Important for beforeunload
      });

      if (response.ok) {
        // Clear backup
        this.clearBackup();
      }
    } catch (error) {
      console.error('Error sending analytics:', error);
      // Restore events
      this.events = [...eventsToSend, ...this.events];
      
      // Backup to localStorage
      this.backupEvents(eventsToSend);
    }
  }

  // Backup events to localStorage
  backupEvents(events) {
    try {
      const backups = JSON.parse(localStorage.getItem('analytics_backup') || '[]');
      backups.push(...events);
      
      // Keep only last 1000 events
      while (backups.length > 1000) {
        backups.shift();
      }
      
      localStorage.setItem('analytics_backup', JSON.stringify(backups));
    } catch (error) {
      console.error('Error backing up events:', error);
    }
  }

  // Clear backup
  clearBackup() {
    localStorage.removeItem('analytics_backup');
  }

  // Restore backup
  restoreBackup() {
    try {
      const backups = JSON.parse(localStorage.getItem('analytics_backup') || '[]');
      if (backups.length > 0) {
        this.events = [...backups, ...this.events];
        this.clearBackup();
      }
    } catch (error) {
      console.error('Error restoring backup:', error);
    }
  }

  // Get events count
  getEventsCount() {
    return this.events.length;
  }

  // Clear all events
  clearEvents() {
    this.events = [];
  }

  // Export events for debugging
  exportEvents() {
    return {
      events: this.events,
      sessionId: this.sessionId,
      userId: this.userId,
      totalEvents: this.events.length
    };
  }
}

// Create singleton instance
const analyticsService = new AnalyticsService();

export default analyticsService;