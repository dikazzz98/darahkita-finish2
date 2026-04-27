import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import cacheService from '../services/cache';
import websocketService from '../services/websocket';

// Create context
const BloodStockContext = createContext(null);

// Custom hook to use blood stock context
export const useBloodStock = () => {
  const context = useContext(BloodStockContext);
  if (!context) {
    throw new Error('useBloodStock must be used within a BloodStockProvider');
  }
  return context;
};

// Blood Stock Provider component
export const BloodStockProvider = ({ children }) => {
  const { isAuthenticated, hasRole } = useAuth();
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');

  // Load blood stocks
  const loadStocks = useCallback(async (city = '') => {
    setLoading(true);
    setError(null);

    try {
      const cacheKey = `blood_stock_${city || 'all'}`;
      const cached = cacheService.get(cacheKey);

      if (cached) {
        setStocks(cached);
        setLastUpdate(new Date());
        setLoading(false);
        return;
      }

      const response = await axios.get('/api/blood-stock', {
        params: { city }
      });

      const data = response.data;
      setStocks(data);
      setLastUpdate(new Date());
      
      // Cache for 5 minutes
      cacheService.set(cacheKey, data, 5 * 60 * 1000);

      // Check for alerts
      checkStockAlerts(data);
    } catch (error) {
      console.error('Error loading blood stocks:', error);
      setError('Gagal memuat stok darah');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load stock by city
  const loadStockByCity = async (city) => {
    setSelectedCity(city);
    return loadStocks(city);
  };

  // Get stock by hospital
  const getStockByHospital = async (hospitalId) => {
    try {
      const cacheKey = `hospital_stock_${hospitalId}`;
      const cached = cacheService.get(cacheKey);

      if (cached) {
        return cached;
      }

      const response = await axios.get(`/api/blood-stock/hospital/${hospitalId}`);
      const data = response.data;
      
      cacheService.set(cacheKey, data, 5 * 60 * 1000);
      
      return data;
    } catch (error) {
      console.error('Error getting hospital stock:', error);
      throw error;
    }
  };

  // Update stock (PMI only)
  const updateStock = async (hospitalId, stockData) => {
    if (!hasRole(['pmi', 'admin'])) {
      throw new Error('Unauthorized');
    }

    try {
      const response = await axios.put('/api/blood-stock', {
        hospital_id: hospitalId,
        ...stockData
      });

      // Clear cache
      cacheService.deletePattern('blood_stock_*');
      cacheService.deletePattern(`hospital_stock_${hospitalId}`);

      // Reload stocks
      await loadStocks(selectedCity);

      return response.data;
    } catch (error) {
      console.error('Error updating stock:', error);
      throw error;
    }
  };

  // Check stock alerts
  const checkStockAlerts = (stockData) => {
    const newAlerts = [];

    stockData.forEach(stock => {
      if (stock.quantity === 0) {
        newAlerts.push({
          type: 'unavailable',
          hospital: stock.hospital_name,
          bloodType: stock.blood_type,
          message: `Stok ${stock.blood_type} di ${stock.hospital_name} habis`
        });
      } else if (stock.quantity < 20) {
        newAlerts.push({
          type: 'critical',
          hospital: stock.hospital_name,
          bloodType: stock.blood_type,
          quantity: stock.quantity,
          message: `Stok ${stock.blood_type} di ${stock.hospital_name} kritis (${stock.quantity} kantong)`
        });
      } else if (stock.quantity < 50) {
        newAlerts.push({
          type: 'low',
          hospital: stock.hospital_name,
          bloodType: stock.blood_type,
          quantity: stock.quantity,
          message: `Stok ${stock.blood_type} di ${stock.hospital_name} menipis (${stock.quantity} kantong)`
        });
      }
    });

    setAlerts(newAlerts);
  };

  // Get total stock by blood type
  const getTotalByBloodType = (bloodType) => {
    return stocks
      .filter(s => s.blood_type === bloodType)
      .reduce((sum, s) => sum + s.quantity, 0);
  };

  // Get stock summary
  const getStockSummary = () => {
    const summary = {
      Aplus: 0,
      Aminus: 0,
      Bplus: 0,
      Bminus: 0,
      Oplus: 0,
      Ominus: 0,
      ABplus: 0,
      ABminus: 0,
      total: 0,
      hospitals: new Set()
    };

    stocks.forEach(stock => {
      const type = stock.blood_type.replace('+', 'plus').replace('-', 'minus');
      summary[type] += stock.quantity;
      summary.total += stock.quantity;
      summary.hospitals.add(stock.hospital_name);
    });

    summary.hospitals = summary.hospitals.size;

    return summary;
  };

  // Get hospitals with stock
  const getHospitalsWithStock = (bloodType = null) => {
    let filtered = stocks;

    if (bloodType) {
      filtered = filtered.filter(s => s.blood_type === bloodType && s.quantity > 0);
    } else {
      filtered = filtered.filter(s => s.quantity > 0);
    }

    const hospitals = new Map();

    filtered.forEach(stock => {
      if (!hospitals.has(stock.hospital_name)) {
        hospitals.set(stock.hospital_name, {
          name: stock.hospital_name,
          city: stock.city,
          address: stock.address,
          phone: stock.phone,
          stocks: []
        });
      }
      hospitals.get(stock.hospital_name).stocks.push({
        blood_type: stock.blood_type,
        quantity: stock.quantity
      });
    });

    return Array.from(hospitals.values());
  };

  // Get cities with stock
  const getCitiesWithStock = () => {
    const cities = new Set();
    stocks.forEach(stock => {
      if (stock.quantity > 0) {
        cities.add(stock.city);
      }
    });
    return Array.from(cities).sort();
  };

  // Get blood types available
  const getAvailableBloodTypes = () => {
    const types = new Set();
    stocks.forEach(stock => {
      if (stock.quantity > 0) {
        types.add(stock.blood_type);
      }
    });
    return Array.from(types).sort();
  };

  // Get stock history
  const getStockHistory = async (hospitalId, days = 30) => {
    try {
      const response = await axios.get(`/api/blood-stock/${hospitalId}/history`, {
        params: { days }
      });
      return response.data;
    } catch (error) {
      console.error('Error getting stock history:', error);
      throw error;
    }
  };

  // Get stock forecast
  const getStockForecast = async (hospitalId, bloodType) => {
    try {
      const response = await axios.get(`/api/blood-stock/${hospitalId}/forecast/${bloodType}`);
      return response.data;
    } catch (error) {
      console.error('Error getting stock forecast:', error);
      throw error;
    }
  };

  // Handle WebSocket stock updates
  useEffect(() => {
    const handleStockUpdate = (data) => {
      setStocks(prev => {
        const index = prev.findIndex(s => 
          s.hospital_id === data.hospital_id && s.blood_type === data.blood_type
        );

        if (index >= 0) {
          const updated = [...prev];
          updated[index] = { ...updated[index], ...data };
          return updated;
        } else {
          return [...prev, data];
        }
      });

      setLastUpdate(new Date());
      
      // Clear cache
      cacheService.deletePattern('blood_stock_*');
    };

    websocketService.on('stock:update', handleStockUpdate);

    return () => {
      websocketService.off('stock:update', handleStockUpdate);
    };
  }, []);

  // Context value
  const value = {
    stocks,
    loading,
    error,
    lastUpdate,
    alerts,
    selectedCity,
    loadStocks,
    loadStockByCity,
    getStockByHospital,
    updateStock,
    getTotalByBloodType,
    getStockSummary,
    getHospitalsWithStock,
    getCitiesWithStock,
    getAvailableBloodTypes,
    getStockHistory,
    getStockForecast
  };

  return (
    <BloodStockContext.Provider value={value}>
      {children}
    </BloodStockContext.Provider>
  );
};

export default BloodStockContext;