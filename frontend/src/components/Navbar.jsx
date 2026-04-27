import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Divider,
  ListItemIcon,
  Badge
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bloodtype as BloodtypeIcon,
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Person as PersonIcon,
  Logout as LogoutIcon,
  Notifications as NotificationsIcon,
  LocalHospital as HospitalIcon,
  Article as ArticleIcon,
  Info as InfoIcon,
  ContactMail as ContactIcon,
  Home as HomeIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileMenuEl, setMobileMenuEl] = useState(null);
  const [notificationEl, setNotificationEl] = useState(null);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMobileMenu = (event) => {
    setMobileMenuEl(event.currentTarget);
  };

  const handleNotificationMenu = (event) => {
    setNotificationEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setMobileMenuEl(null);
    setNotificationEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    handleClose();
  };

  const menuItems = [
    { text: 'Beranda', path: '/', icon: <HomeIcon /> },
    { text: 'Tentang Kami', path: '/about', icon: <InfoIcon /> },
    { text: 'Stok Darah', path: '/stock', icon: <BloodtypeIcon /> },
    { text: 'Berita PMI', path: '/news', icon: <ArticleIcon /> },
    { text: 'Info Donor', path: '/donor-info', icon: <HospitalIcon /> },
    { text: 'Kontak', path: '/contact', icon: <ContactIcon /> }
  ];

  return (
    <AppBar 
      position="sticky" 
      elevation={0}
      sx={{ 
        backgroundColor: 'white',
        borderBottom: '1px solid',
        borderColor: 'grey.200'
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
          {/* Logo and Brand - Left */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <BloodtypeIcon 
              sx={{ 
                color: 'primary.main', 
                mr: 1, 
                fontSize: 32,
                animation: 'pulse 2s infinite',
                '@keyframes pulse': {
                  '0%': { transform: 'scale(1)' },
                  '50%': { transform: 'scale(1.1)' },
                  '100%': { transform: 'scale(1)' }
                }
              }} 
            />
            <Typography
              variant="h6"
              component={Link}
              to="/"
              sx={{
                fontWeight: 800,
                color: 'primary.main',
                textDecoration: 'none',
                letterSpacing: '1px',
                fontSize: { xs: '1.2rem', md: '1.5rem' },
                background: 'linear-gradient(45deg, #c62828 30%, #b71c1c 90%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              DARAHKITA
            </Typography>
          </Box>

          {/* Desktop Menu - Center */}
          <Box sx={{ 
            display: { xs: 'none', md: 'flex' }, 
            gap: 1,
            alignItems: 'center'
          }}>
            {menuItems.map((item) => (
              <Button
                key={item.text}
                component={Link}
                to={item.path}
                startIcon={item.icon}
                sx={{
                  color: 'text.secondary',
                  '&:hover': {
                    color: 'primary.main',
                    backgroundColor: 'rgba(198, 40, 40, 0.04)'
                  },
                  '&.active': {
                    color: 'primary.main',
                    fontWeight: 600
                  }
                }}
              >
                {item.text}
              </Button>
            ))}
          </Box>

          {/* Right Section - User Menu & Actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {user ? (
              <>
                {/* Notifications */}
                <IconButton 
                  onClick={handleNotificationMenu}
                  sx={{ 
                    color: 'text.secondary',
                    '&:hover': { color: 'primary.main' }
                  }}
                >
                  <Badge badgeContent={3} color="error">
                    <NotificationsIcon />
                  </Badge>
                </IconButton>

                {/* User Menu */}
                <Button
                  onClick={handleMenu}
                  sx={{
                    textTransform: 'none',
                    color: 'text.primary',
                    '&:hover': {
                      backgroundColor: 'rgba(198, 40, 40, 0.04)'
                    }
                  }}
                  startIcon={
                    <Avatar 
                      sx={{ 
                        width: 32, 
                        height: 32, 
                        bgcolor: 'primary.main',
                        fontSize: '0.9rem'
                      }}
                    >
                      {user.full_name?.charAt(0).toUpperCase()}
                    </Avatar>
                  }
                >
                  <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {user.full_name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {user.role === 'pmi' ? 'PMI' : 
                       user.role === 'pendonor' ? 'Pendonor' :
                       user.role === 'pasien' ? 'Pasien' : 'Sukarelawan'}
                    </Typography>
                  </Box>
                </Button>

                {/* Desktop User Menu Dropdown */}
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleClose}
                  onClick={handleClose}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  PaperProps={{
                    elevation: 2,
                    sx: {
                      mt: 1.5,
                      minWidth: 200,
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'grey.200'
                    }
                  }}
                >
                  <MenuItem component={Link} to="/dashboard">
                    <ListItemIcon>
                      <DashboardIcon fontSize="small" />
                    </ListItemIcon>
                    Dashboard
                  </MenuItem>
                  <MenuItem component={Link} to="/profile">
                    <ListItemIcon>
                      <PersonIcon fontSize="small" />
                    </ListItemIcon>
                    Profil Saya
                  </MenuItem>
                  <Divider />
                  <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                    <ListItemIcon>
                      <LogoutIcon fontSize="small" color="error" />
                    </ListItemIcon>
                    Logout
                  </MenuItem>
                </Menu>

                {/* Notifications Menu */}
                <Menu
                  anchorEl={notificationEl}
                  open={Boolean(notificationEl)}
                  onClose={handleClose}
                  PaperProps={{
                    elevation: 2,
                    sx: {
                      mt: 1.5,
                      width: 320,
                      maxHeight: 400,
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'grey.200'
                    }
                  }}
                >
                  <Box sx={{ p: 2 }}>
                    <Typography variant="h6" gutterBottom>
                      Notifikasi
                    </Typography>
                    <Divider />
                    <Box sx={{ mt: 1 }}>
                      {[1, 2, 3].map((i) => (
                        <Box 
                          key={i}
                          sx={{ 
                            p: 1.5, 
                            mb: 1,
                            borderRadius: 1,
                            bgcolor: i === 1 ? 'primary.50' : 'transparent',
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'grey.50' }
                          }}
                        >
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {i === 1 ? '🩸 Darah Dibutuhkan' : 
                             i === 2 ? '✅ Donasi Berhasil' : 
                             '📅 Jadwal Donasi'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {i === 1 ? 'Pasien di Jakarta membutuhkan darah A+' :
                             i === 2 ? 'Terima kasih telah mendonorkan darah' :
                             'Jadwal donor Anda minggu depan'}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                    <Button fullWidth sx={{ mt: 1 }} size="small">
                      Lihat Semua
                    </Button>
                  </Box>
                </Menu>
              </>
            ) : (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button 
                  color="inherit" 
                  component={Link} 
                  to="/login"
                  sx={{
                    color: 'text.secondary',
                    '&:hover': { color: 'primary.main' }
                  }}
                >
                  Login
                </Button>
                <Button 
                  color="primary" 
                  variant="contained" 
                  component={Link} 
                  to="/register"
                  sx={{
                    borderRadius: 20,
                    px: 3,
                    boxShadow: 'none',
                    '&:hover': {
                      boxShadow: '0 4px 12px rgba(198, 40, 40, 0.3)'
                    }
                  }}
                >
                  Daftar
                </Button>
              </Box>
            )}

            {/* Mobile Menu Icon */}
            <IconButton
              size="large"
              onClick={handleMobileMenu}
              sx={{ 
                display: { xs: 'flex', md: 'none' },
                color: 'text.secondary'
              }}
            >
              <MenuIcon />
            </IconButton>

            {/* Mobile Menu Dropdown */}
            <Menu
              anchorEl={mobileMenuEl}
              open={Boolean(mobileMenuEl)}
              onClose={handleClose}
              PaperProps={{
                sx: {
                  width: '100%',
                  maxWidth: 300,
                  mt: 1.5
                }
              }}
            >
              {menuItems.map((item) => (
                <MenuItem 
                  key={item.text}
                  component={Link}
                  to={item.path}
                  onClick={handleClose}
                >
                  <ListItemIcon>
                    {item.icon}
                  </ListItemIcon>
                  {item.text}
                </MenuItem>
              ))}
              {!user && (
                <Box sx={{ p: 2 }}>
                  <Button 
                    fullWidth 
                    variant="contained" 
                    component={Link} 
                    to="/login"
                    onClick={handleClose}
                  >
                    Login
                  </Button>
                </Box>
              )}
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;