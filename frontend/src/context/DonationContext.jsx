import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import websocketService from '../services/websocket';
import analyticsService from '../services/analytics';

// Create context
const DonationContext = createContext(null);

// Custom hook to use donation context
export const useDonations = () => {
  const context = useContext(DonationContext);
  if (!context) {
    throw new Error('useDonations must be used within a DonationProvider');
  }
  return context;
};

// Donation Provider component
export const DonationProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [requests, setRequests] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [myDonations, setMyDonations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    fulfilled: 0,
    cancelled: 0
  });

  // Load donation requests
  const loadRequests = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get('/api/donation-requests', {
        params: filters
      });

      setRequests(response.data);
    } catch (error) {
      console.error('Error loading donation requests:', error);
      setError('Gagal memuat permintaan donor');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load user's requests
  const loadMyRequests = useCallback(async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    try {
      const response = await axios.get('/api/donation-requests/my');
      setMyRequests(response.data);
      updateStats(response.data);
    } catch (error) {
      console.error('Error loading my requests:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Load user's donation history
  const loadMyDonations = useCallback(async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    try {
      const response = await axios.get('/api/donations/my');
      setMyDonations(response.data);
    } catch (error) {
      console.error('Error loading my donations:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Update stats
  const updateStats = (requestsList) => {
    const newStats = {
      total: requestsList.length,
      pending: requestsList.filter(r => r.status === 'pending').length,
      fulfilled: requestsList.filter(r => r.status === 'fulfilled').length,
      cancelled: requestsList.filter(r => r.status === 'cancelled').length
    };
    setStats(newStats);
  };

  // Create donation request
  const createRequest = async (requestData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('/api/donation-requests', requestData);

      // Track event
      analyticsService.trackBloodRequest(
        response.data.id,
        requestData.bloodType,
        requestData.urgency,
        requestData.location
      );

      // Refresh lists
      await loadMyRequests();
      await loadRequests();

      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Gagal membuat permintaan';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  // Respond to donation request
  const respondToRequest = async (requestId) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(`/api/donation-requests/${requestId}/respond`);

      // Track event
      analyticsService.trackEvent('donation_response', {
        requestId,
        donorId: user?.id
      });

      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Gagal merespon permintaan';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  // Cancel donation request
  const cancelRequest = async (requestId) => {
    setLoading(true);
    setError(null);

    try {
      await axios.post(`/api/donation-requests/${requestId}/cancel`);

      // Refresh lists
      await loadMyRequests();
      await loadRequests();

      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Gagal membatalkan permintaan';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  // Schedule donation
  const scheduleDonation = async (requestId, donorId, scheduleData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(`/api/donation-requests/${requestId}/schedule`, {
        donorId,
        ...scheduleData
      });

      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Gagal menjadwalkan donor';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  // Complete donation
  const completeDonation = async (requestId, donationData) => {
    setLoading(true);
    setError(null);

    try {
      await axios.post(`/api/donation-requests/${requestId}/complete`, donationData);

      // Refresh lists
      await loadMyRequests();
      await loadMyDonations();

      // Track event
      analyticsService.trackDonation(
        user?.id,
        donationData.bloodType,
        donationData.quantity,
        donationData.location
      );

      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Gagal menyelesaikan donor';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  // Search nearby hospitals
  const searchHospitals = async (location, bloodType, radius = 50) => {
    try {
      const response = await axios.post('/api/donation-requests/search-hospitals', {
        latitude: location.lat,
        longitude: location.lng,
        bloodType,
        radius
      });

      return response.data;
    } catch (error) {
      console.error('Error searching hospitals:', error);
      throw error;
    }
  };

  // Get potential donors
  const getPotentialDonors = async (requestId) => {
    try {
      const response = await axios.get(`/api/donation-requests/${requestId}/potential-donors`);
      return response.data;
    } catch (error) {
      console.error('Error getting potential donors:', error);
      throw error;
    }
  };

  // Get donation statistics
  const getDonationStats = async () => {
    try {
      const response = await axios.get('/api/donations/stats');
      return response.data;
    } catch (error) {
      console.error('Error getting donation stats:', error);
      throw error;
    }
  };

  // Get user's donation timeline
  const getDonationTimeline = async () => {
    try {
      const response = await axios.get('/api/donations/timeline');
      return response.data;
    } catch (error) {
      console.error('Error getting donation timeline:', error);
      throw error;
    }
  };

  // Check if user can donate
  const canDonate = () => {
    if (!user) return false;
    
    const lastDonation = myDonations[0]?.date;
    if (!lastDonation) return true;

    const monthsDiff = (new Date() - new Date(lastDonation)) / (1000 * 60 * 60 * 24 * 30);
    const requiredMonths = user.gender === 'L' ? 3 : 4;

    return monthsDiff >= requiredMonths;
  };

  // Get next eligible date
  const getNextEligibleDate = () => {
    if (!user || myDonations.length === 0) return new Date();

    const lastDonation = new Date(myDonations[0]?.date);
    const monthsToAdd = user.gender === 'L' ? 3 : 4;
    
    lastDonation.setMonth(lastDonation.getMonth() + monthsToAdd);
    return lastDonation;
  };

  // Handle WebSocket updates
  useEffect(() => {
    const handleNewRequest = (data) => {
      setRequests(prev => [data.request, ...prev]);
    };

    const handleRequestUpdate = (data) => {
      setRequests(prev =>
        prev.map(r => r.id === data.request.id ? data.request : r)
      );
      
      if (data.request.user_id === user?.id) {
        setMyRequests(prev =>
          prev.map(r => r.id === data.request.id ? data.request : r)
        );
      }
    };

    websocketService.on('donation:new', handleNewRequest);
    websocketService.on('donation:update', handleRequestUpdate);

    return () => {
      websocketService.off('donation:new', handleNewRequest);
      websocketService.off('donation:update', handleRequestUpdate);
    };
  }, [user]);

  // Load data on mount
  useEffect(() => {
    loadRequests();
    
    if (isAuthenticated) {
      loadMyRequests();
      loadMyDonations();
    }
  }, [isAuthenticated, loadRequests, loadMyRequests, loadMyDonations]);

  // Context value
  const value = {
    requests,
    myRequests,
    myDonations,
    loading,
    error,
    stats,
    loadRequests,
    loadMyRequests,
    loadMyDonations,
    createRequest,
    respondToRequest,
    cancelRequest,
    scheduleDonation,
    completeDonation,
    searchHospitals,
    getPotentialDonors,
    getDonationStats,
    getDonationTimeline,
    canDonate,
    getNextEligibleDate
  };

  return (
    <DonationContext.Provider value={value}>
      {children}
    </DonationContext.Provider>
  );
};

export default DonationContext;