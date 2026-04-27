import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create context
const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Load session saat app pertama buka
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsedUser);
        setIsAuthenticated(true);
        axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      } catch (e) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  // Login
  const login = async (email, password, rememberMe = false) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, { email, password });
      const data = response.data;

      // Backend bisa kembalikan 'token' atau 'accessToken'
      const authToken = data.token || data.accessToken;
      const userData = data.user;

      setToken(authToken);
      setUser(userData);
      setIsAuthenticated(true);
      axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;

      localStorage.setItem('token', authToken);
      localStorage.setItem('user', JSON.stringify(userData));
      if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
      }

      return { success: true, user: userData };
    } catch (error) {
      const message = error.response?.data?.error || error.response?.data?.message || 'Login gagal';
      return { success: false, error: message };
    }
  };

  // Register
  const register = async (userData) => {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, userData);
      const data = response.data;

      // Jika backend langsung kembalikan token (auto-login setelah register)
      if (data.token || data.accessToken) {
        const authToken = data.token || data.accessToken;
        const user = data.user;

        setToken(authToken);
        setUser(user);
        setIsAuthenticated(true);
        axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;

        localStorage.setItem('token', authToken);
        localStorage.setItem('user', JSON.stringify(user));
        if (data.refreshToken) {
          localStorage.setItem('refreshToken', data.refreshToken);
        }

        return { success: true, user };
      }

      return { success: true };
    } catch (error) {
      const message = error.response?.data?.error || error.response?.data?.message || 'Pendaftaran gagal';
      return { success: false, error: message };
    }
  };

  // Logout
  const logout = async () => {
    try {
      if (token) {
        await axios.post(`${API_URL}/auth/logout`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch (e) {
      // Tetap logout meski request gagal
    } finally {
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('refreshToken');
    }
  };

  // Update user
  const updateUser = async (userData) => {
    try {
      const response = await axios.put(`${API_URL}/users/profile`, userData);
      const updatedUser = response.data.user || response.data;
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return { success: true, user: updatedUser };
    } catch (error) {
      const message = error.response?.data?.error || 'Gagal mengupdate profil';
      return { success: false, error: message };
    }
  };

  // Helper: cek role
  const hasRole = (roles) => {
    if (!user) return false;
    return Array.isArray(roles) ? roles.includes(user.role) : user.role === roles;
  };

  // Helper: inisial nama
  const getUserInitials = () => {
    if (!user?.full_name) return 'U';
    return user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Helper: nama tampil
  const getDisplayName = () => {
    if (!user) return 'User';
    return user.full_name || user.email || 'User';
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
    hasRole,
    getUserInitials,
    getDisplayName,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;