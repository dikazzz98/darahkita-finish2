import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { CssBaseline, Button, Container, Typography } from '@mui/material';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import LoadingSpinner from './components/LoadingSpinner';
import { BloodStockProvider } from './context/BloodStockContext';
import { DonationProvider } from './context/DonationContext';

// Layout Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import EmergencyAlert from './components/EmergencyAlert';

// Page Components
import Home from './pages/Home';
import About from './pages/About';
import BloodStock from './pages/BloodStock';
import News from './pages/News';
import DonorInfo from './pages/DonorInfo';
import Contact from './pages/Contact';
import BloodRequest from './pages/BloodRequest';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import DashboardPMI from './pages/DashboardPMI';
import DashboardPendonor from './pages/DashboardPendonor';
import DashboardSukarelawan from './pages/DashboardSukarelawan';
import Profile from './pages/Profile';
import RhesusNegatif from './pages/RhesusNegatif';

// Services
import analyticsService from './services/analytics';
import './styles/global.css';

function App() {
  // Track page views
  useEffect(() => {
    analyticsService.trackPageView();

    const handleRouteChange = () => {
      analyticsService.trackPageView();
    };

    window.addEventListener('popstate', handleRouteChange);

    return () => {
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <BloodStockProvider>
            <DonationProvider>
              <Router>
                <CssBaseline />
                <div className="app">
                  <Navbar />
                  <main className="main-content">
                    <Routes>
                      {/* Public Routes */}
                      <Route path="/" element={<Home />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/stock" element={<BloodStock />} />
                      <Route path="/news" element={<News />} />
                      <Route path="/donor-info" element={<DonorInfo />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/rhesus-negatif" element={<RhesusNegatif />} />
                      
                      {/* Auth Routes */}
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      
                      {/* Protected Routes */}
                      <Route path="/dashboard" element={
                        <PrivateRoute>
                          <DashboardRouter />
                        </PrivateRoute>
                      } />
                      <Route path="/dashboard-pmi" element={
                        <PrivateRoute>
                          <DashboardPMI />
                        </PrivateRoute>
                      } />
                      <Route path="/profile" element={
                        <PrivateRoute>
                          <Profile />
                        </PrivateRoute>
                      } />
                      <Route path="/blood-request" element={
                        <PrivateRoute>
                          <BloodRequest />
                        </PrivateRoute>
                      } />
                      
                      {/* 404 Route */}
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </main>
                  <Footer />
                  <Chatbot />
                  <EmergencyAlert />
                </div>
              </Router>
            </DonationProvider>
          </BloodStockProvider>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

// Private Route Component
// Router dashboard berdasarkan role
const DashboardRouter = () => {
  const { user } = useAuth();
  if (user?.role === 'pmi' || user?.role === 'admin') return <DashboardPMI />;
  if (user?.role === 'pendonor') return <DashboardPendonor />;
  if (user?.role === 'sukarelawan') return <DashboardSukarelawan />;
  return <Dashboard />;  // fallback untuk pasien / role lain
};

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <LoadingSpinner fullScreen message="Memuat..." />;
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Not Found Component
const NotFound = () => {
  return (
    <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
      <Typography variant="h1" sx={{ fontSize: '6rem', fontWeight: 700, color: 'primary.main' }}>
        404
      </Typography>
      <Typography variant="h4" gutterBottom>
        Halaman Tidak Ditemukan
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Maaf, halaman yang Anda cari tidak ada atau telah dipindahkan.
      </Typography>
      <Button component={Link} to="/" variant="contained" size="large">
        Kembali ke Beranda
      </Button>
    </Container>
  );
};

export default App;