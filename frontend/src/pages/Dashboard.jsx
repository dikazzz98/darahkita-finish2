import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Container, Grid, Paper, Typography, Box, Avatar, Button,
  Card, CardContent, List, ListItem, ListItemIcon, ListItemText,
  Chip, LinearProgress, Tabs, Tab, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Badge,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, FormControl, InputLabel, Select
} from '@mui/material';
import {
  Bloodtype, Favorite, Notifications, Edit, 
  Visibility, CheckCircle, TrendingUp, CalendarToday, Group,
  Schedule, Warning, Info, Person, Lock, Delete, Logout
} from '@mui/icons-material';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import DonationRequestCard from '../components/DonationRequestCard';
import StatisticsCard from '../components/StatisticsCard';
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [donationHistory, setDonationHistory] = useState([]);
  const [activeRequests, setActiveRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [openProfile, setOpenProfile] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchDashboardData();
  }, [user, navigate]);

  const fetchDashboardData = async () => {
    setLoading(true);
    // Mock data
    setTimeout(() => {
      setStats({
        totalDonations: 12,
        nextDonation: '2024-03-15',
        livesSaved: 36,
        points: 1250,
        rank: 'Gold Donor',
        pendingRequests: 2,
        completedRequests: 8
      });

      setDonationHistory([
        {
          id: 1,
          date: '2024-01-15',
          location: 'PMI Jakarta Pusat',
          bloodType: 'A+',
          quantity: 1,
          status: 'completed'
        },
        {
          id: 2,
          date: '2023-12-10',
          location: 'RSUD Tarakan',
          bloodType: 'A+',
          quantity: 1,
          status: 'completed'
        },
        {
          id: 3,
          date: '2023-09-05',
          location: 'PMI Jakarta Selatan',
          bloodType: 'A+',
          quantity: 1,
          status: 'completed'
        }
      ]);

      setActiveRequests([
        {
          id: 1,
          patient: 'Budi Santoso',
          bloodType: 'A+',
          quantity: 2,
          urgency: 'high',
          location: 'RSUD Tarakan',
          timeRemaining: '2 jam'
        },
        {
          id: 2,
          patient: 'Siti Aminah',
          bloodType: 'O-',
          quantity: 1,
          urgency: 'medium',
          location: 'RS Siloam',
          timeRemaining: '5 jam'
        }
      ]);

      setNotifications([
        {
          id: 1,
          type: 'reminder',
          title: 'Jadwal Donor',
          message: 'Anda dapat melakukan donor lagi dalam 3 hari',
          time: '2 jam lalu',
          read: false
        },
        {
          id: 2,
          type: 'request',
          title: 'Darah Dibutuhkan',
          message: 'Pasien di RSUD Tarakan membutuhkan darah A+',
          time: '5 jam lalu',
          read: true
        }
      ]);

      setLoading(false);
    }, 1500);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  const chartData = [
    { month: 'Jan', donations: 4 },
    { month: 'Feb', donations: 3 },
    { month: 'Mar', donations: 5 },
    { month: 'Apr', donations: 2 },
    { month: 'Mei', donations: 4 },
    { month: 'Jun', donations: 3 }
  ];

  const pieData = [
    { name: 'A+', value: 35 },
    { name: 'B+', value: 25 },
    { name: 'O+', value: 20 },
    { name: 'AB+', value: 10 },
    { name: 'Lainnya', value: 10 }
  ];

  const COLORS = ['#c62828', '#ef5350', '#ff8a80', '#ffcdd2', '#b71c1c'];

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2, textAlign: 'center' }}>Memuat dashboard...</Typography>
      </Container>
    );
  }

  const handleAcceptDonor = async (requestId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`${API_URL}/requests/${requestId}/action`, 
        { status: 'agreed' }, // Mengubah status jadi 'agreed' (Disetujui)
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert("Darah cocok! Notifikasi segera dikirim ke PMI & Pendonor.");
      fetchDashboardData(); // Refresh data agar tombolnya hilang setelah diklik
    } catch (err) {
      console.error("Gagal menerima pendonor:", err);
      alert("Terjadi kesalahan saat memproses permintaan.");
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar 
                sx={{ 
                  width: 80, 
                  height: 80, 
                  bgcolor: 'primary.main',
                  fontSize: '2rem'
                }}
              >
                {user?.full_name?.charAt(0)}
              </Avatar>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  Selamat Datang, {user?.full_name}!
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                  <Chip 
                    icon={<Bloodtype />} 
                    label={user?.blood_type || 'Belum diisi'} 
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                  <Chip 
                    icon={<Favorite />} 
                    label={`${stats.totalDonations} Donasi`} 
                    size="small"
                    color="success"
                  />
                  <Chip 
                    icon={<TrendingUp />} 
                    label={stats.rank} 
                    size="small"
                    color="warning"
                  />
                </Box>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button 
                variant="outlined" 
                startIcon={<Edit />}
                onClick={() => setOpenProfile(true)}
              >
                Edit Profil
              </Button>
              <Button 
                variant="contained" 
                color="primary"
                onClick={() => navigate('/blood-request')}
              >
                Butuh Darah
              </Button>
              <IconButton color="primary">
                <Badge badgeContent={notifications.filter(n => !n.read).length} color="error">
                  <Notifications />
                </Badge>
              </IconButton>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard
            title="Total Donasi"
            value={stats.totalDonations}
            icon={<Bloodtype sx={{ fontSize: 30 }} />}
            color="primary"
            trend={15}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard
            title="Nyawa Terselamatkan"
            value={stats.livesSaved}
            icon={<Favorite sx={{ fontSize: 30 }} />}
            color="success"
            trend={20}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard
            title="Poin Donor"
            value={stats.points}
            icon={<Group sx={{ fontSize: 30 }} />}
            color="warning"
            subtitle="Gold Member"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard
            title="Donasi Berikutnya"
            value={stats.nextDonation}
            icon={<CalendarToday sx={{ fontSize: 30 }} />}
            color="info"
            subtitle="Dalam 3 hari"
          />
        </Grid>
      </Grid>

      {/* Main Content Tabs */}
      <Paper sx={{ width: '100%', mb: 3 }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="Ringkasan" />
          <Tab label="Riwayat Donasi" />
          <Tab label="Permintaan Aktif" />
          <Tab label="Notifikasi" />
          <Tab label="Statistik" />
          <Tab label="Pengaturan" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {/* Ringkasan Tab */}
          {tabValue === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <Typography variant="h6" gutterBottom>
                  Grafik Donasi 6 Bulan Terakhir
                </Typography>
                <Paper sx={{ p: 2, height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Area 
                        type="monotone" 
                        dataKey="donations" 
                        stroke="#c62828" 
                        fill="#ffcdd2" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>
                  Distribusi Golongan Darah
                </Typography>
                <Paper sx={{ p: 2, height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Aktivitas Terbaru
                </Typography>
                <List>
                  {donationHistory.slice(0, 3).map((item) => (
                    <ListItem key={item.id} divider>
                      <ListItemIcon>
                        <CheckCircle color="success" />
                      </ListItemIcon>
                      <ListItemText
                        primary={`Donasi darah ${item.bloodType} di ${item.location}`}
                        secondary={new Date(item.date).toLocaleDateString('id-ID')}
                      />
                      <Chip label="Selesai" size="small" color="success" />
                    </ListItem>
                  ))}
                </List>
              </Grid>
            </Grid>
          )}

          {/* Riwayat Donasi Tab */}
          {tabValue === 1 && (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Tanggal</TableCell>
                    <TableCell>Lokasi</TableCell>
                    <TableCell>Golongan Darah</TableCell>
                    <TableCell>Jumlah</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Aksi</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {donationHistory.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{new Date(item.date).toLocaleDateString('id-ID')}</TableCell>
                      <TableCell>{item.location}</TableCell>
                      <TableCell>
                        <Chip 
                          icon={<Bloodtype />} 
                          label={item.bloodType} 
                          size="small"
                          color="primary"
                        />
                      </TableCell>
                      <TableCell>{item.quantity} kantong</TableCell>
                      <TableCell>
                        <Chip 
                          label="Selesai" 
                          size="small" 
                          color="success"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small">
                          <Visibility />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {/* Permintaan Aktif Tab */}
          {tabValue === 2 && (
            <Grid container spacing={2}>
              {activeRequests.map((request) => (
                <Grid item xs={12} md={6} key={request.id}>
                  <Card variant="outlined">
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Typography variant="h6">{request.patient}</Typography>
                        <Chip 
                          label={`Darurat - ${request.timeRemaining}`}
                          color="error"
                          size="small"
                        />
                      </Box>
                      <Grid container spacing={1}>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Golongan Darah
                          </Typography>
                          <Typography variant="h6">{request.bloodType}</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Jumlah
                          </Typography>
                          <Typography variant="h6">{request.quantity} kantong</Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2" color="text.secondary">
                            Lokasi
                          </Typography>
                          <Typography variant="body1">{request.location}</Typography>
                        </Grid>
                      </Grid>
                      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                        <Button variant="contained" fullWidth>
                          Saya Bisa Donor
                        </Button>
                        <Button variant="outlined">
                          Detail
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {/* Notifikasi Tab */}
          {tabValue === 3 && (
            <List>
              {notifications.map((notification) => (
                <ListItem 
                  key={notification.id} 
                  divider
                  sx={{ 
                    bgcolor: notification.read ? 'transparent' : 'primary.50',
                    borderRadius: 1,
                    mb: 1
                  }}
                >
                  <ListItemIcon>
                    {notification.type === 'reminder' && <Schedule color="info" />}
                    {notification.type === 'request' && <Warning color="error" />}
                    {notification.type === 'info' && <Info color="primary" />}
                  </ListItemIcon>
                  <ListItemText
                    primary={notification.title}
                    secondary={
                      <>
                        <Typography variant="body2">{notification.message}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {notification.time}
                        </Typography>
                      </>
                    }
                  />
                  {!notification.read && (
                    <Chip label="Baru" size="small" color="primary" />
                  )}
                </ListItem>
              ))}
            </List>
          )}

          {/* Statistik Tab */}
          {tabValue === 4 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Perkembangan Donasi
                </Typography>
                <Paper sx={{ p: 2, height: 400 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="donations" stroke="#c62828" />
                    </LineChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Perbandingan Golongan Darah
                </Typography>
                <Paper sx={{ p: 2, height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={pieData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#c62828" />
                    </BarChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Statistik Donor
                </Typography>
                <Paper sx={{ p: 3 }}>
                  <List>
                    <ListItem>
                      <ListItemText 
                        primary="Total Donasi" 
                        secondary={stats.totalDonations}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText 
                        primary="Rata-rata per Tahun" 
                        secondary="4 kali"
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText 
                        primary="Kantong Darah Terkumpul" 
                        secondary="15 kantong"
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText 
                        primary="Peringkat Donor" 
                        secondary="Top 10%"
                      />
                    </ListItem>
                  </List>
                </Paper>
              </Grid>
            </Grid>
          )}

          {/* Pengaturan Tab */}
          {tabValue === 5 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Pengaturan Akun
                </Typography>
                <List>
                  <ListItem button onClick={() => setOpenProfile(true)}>
                    <ListItemIcon>
                      <Person />
                    </ListItemIcon>
                    <ListItemText primary="Edit Profil" />
                  </ListItem>
                  <ListItem button>
                    <ListItemIcon>
                      <Notifications />
                    </ListItemIcon>
                    <ListItemText primary="Pengaturan Notifikasi" />
                  </ListItem>
                  <ListItem button>
                    <ListItemIcon>
                      <Lock />
                    </ListItemIcon>
                    <ListItemText primary="Ubah Password" />
                  </ListItem>
                  <ListItem button>
                    <ListItemIcon>
                      <Delete />
                    </ListItemIcon>
                    <ListItemText primary="Hapus Akun" />
                  </ListItem>
                  <ListItem button onClick={handleLogout}>
                    <ListItemIcon>
                      <Logout />
                    </ListItemIcon>
                    <ListItemText primary="Logout" />
                  </ListItem>
                </List>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Preferensi Donor
                </Typography>
                <Card>
                  <CardContent>
                    <FormControl fullWidth sx={{ mb: 2 }}>
                      <InputLabel>Notifikasi Donor</InputLabel>
                      <Select defaultValue="all">
                        <MenuItem value="all">Semua Notifikasi</MenuItem>
                        <MenuItem value="urgent">Hanya Darurat</MenuItem>
                        <MenuItem value="none">Tidak Ada</MenuItem>
                      </Select>
                    </FormControl>
                    
                    <FormControl fullWidth sx={{ mb: 2 }}>
                      <InputLabel>Jarak Maksimal</InputLabel>
                      <Select defaultValue="10">
                        <MenuItem value="5">5 km</MenuItem>
                        <MenuItem value="10">10 km</MenuItem>
                        <MenuItem value="20">20 km</MenuItem>
                        <MenuItem value="50">50 km</MenuItem>
                      </Select>
                    </FormControl>

                    <Button variant="contained" fullWidth>
                      Simpan Pengaturan
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </Box>
      </Paper>

      {/* Edit Profile Dialog */}
      <Dialog 
        open={openProfile} 
        onClose={() => setOpenProfile(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Edit Profil
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nama Lengkap"
                defaultValue={user?.full_name}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                defaultValue={user?.email}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nomor Telepon"
                defaultValue={user?.phone}
              />
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Golongan Darah</InputLabel>
                <Select defaultValue={user?.blood_type}>
                  <MenuItem value="A+">A+</MenuItem>
                  <MenuItem value="A-">A-</MenuItem>
                  <MenuItem value="B+">B+</MenuItem>
                  <MenuItem value="B-">B-</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Rhesus</InputLabel>
                <Select defaultValue={user?.rhesus || 'positif'}>
                  <MenuItem value="positif">Positif</MenuItem>
                  <MenuItem value="negatif">Negatif</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Alamat"
                multiline
                rows={2}
                defaultValue={user?.address}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Kota"
                defaultValue={user?.city}
              />
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Provinsi</InputLabel>
                <Select defaultValue={user?.province}>
                  <MenuItem value="DKI Jakarta">DKI Jakarta</MenuItem>
                  <MenuItem value="Jawa Barat">Jawa Barat</MenuItem>
                  <MenuItem value="Jawa Tengah">Jawa Tengah</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenProfile(false)}>Batal</Button>
          <Button variant="contained" onClick={() => setOpenProfile(false)}>
            Simpan
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Dashboard;