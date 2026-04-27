import React, { useState, useEffect, useCallback } from 'react';
import {
  Container, Grid, Paper, Typography, Box, Avatar, Button,
  Card, CardContent, Chip, LinearProgress, Tabs, Tab,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, Badge, Alert, Divider, CircularProgress, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  List, ListItem, ListItemText, ListItemAvatar
} from '@mui/material';
import {
  Bloodtype, Notifications, TrendingUp, Refresh, Logout,
  CheckCircle, Schedule, Assignment, LocalHospital, Warning,
  Info, Person, Visibility, Group, Volunteer, HandshakeOutlined,
  EmojiPeople, Campaign, MedicalServices, PendingActions
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import StatisticsCard from '../components/StatisticsCard';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const COLORS = ['#c62828', '#e53935', '#f57c00', '#388e3c', '#1565c0', '#6a1b9a'];

const DashboardSukarelawan = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [requests, setRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [bloodStocks, setBloodStocks] = useState([]);
  const [error, setError] = useState('');
  const [selectedReq, setSelectedReq] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [filterUrgency, setFilterUrgency] = useState('semua');

  const fetchAll = useCallback(async () => {
    setError('');
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, activityRes, requestRes, notifRes, hospitalRes, stockRes] = await Promise.allSettled([
        axios.get(`${API_URL}/dashboard/stats`, { headers }),
        axios.get(`${API_URL}/dashboard/recent-activities?limit=15`, { headers }),
        axios.get(`${API_URL}/requests?status=menunggu&limit=30`, { headers }),
        axios.get(`${API_URL}/dashboard/notifications/recent?limit=10`, { headers }),
        axios.get(`${API_URL}/hospitals?limit=10`, { headers }),
        axios.get(`${API_URL}/blood-stock/critical`, { headers }),
      ]);

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
      if (activityRes.status === 'fulfilled') setActivities(activityRes.value.data || []);
      if (requestRes.status === 'fulfilled') setRequests(requestRes.value.data?.requests || requestRes.value.data || []);
      if (notifRes.status === 'fulfilled') setNotifications(notifRes.value.data?.notifications || notifRes.value.data || []);
      if (hospitalRes.status === 'fulfilled') setHospitals(hospitalRes.value.data?.hospitals || hospitalRes.value.data || []);
      if (stockRes.status === 'fulfilled') setBloodStocks(stockRes.value.data?.stocks || stockRes.value.data || []);
    } catch (err) {
      setError('Gagal memuat sebagian data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchAll();
  }, [user, navigate, fetchAll]);

  const getUrgencyColor = (u) => ({ darurat: 'error', tinggi: 'warning', sedang: 'info', rendah: 'success' }[u] || 'default');
  const getStatusColor = (s) => ({ menunggu: 'warning', diproses: 'info', dipenuhi: 'success', selesai: 'success' }[s] || 'default');
  const getStatusLabel = (s) => ({ menunggu: 'Menunggu', diproses: 'Diproses', dipenuhi: 'Dipenuhi', selesai: 'Selesai', ditolak: 'Ditolak' }[s] || s);

  const filteredRequests = requests.filter(r =>
    filterUrgency === 'semua' || r.urgency === filterUrgency
  );
  const emergencyCount = requests.filter(r => r.urgency === 'darurat').length;

  if (loading) return (
    <Container sx={{ py: 8, textAlign: 'center' }}>
      <CircularProgress color="warning" size={60} />
      <Typography sx={{ mt: 2 }} color="text.secondary">Memuat dashboard sukarelawan...</Typography>
    </Container>
  );

  // Data chart distribusi urgensi
  const urgencyData = ['darurat', 'tinggi', 'sedang', 'rendah'].map(u => ({
    name: u.charAt(0).toUpperCase() + u.slice(1),
    jumlah: requests.filter(r => r.urgency === u).length
  })).filter(d => d.jumlah > 0);

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>

      {/* HEADER */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2, background: 'linear-gradient(135deg, #e65100 0%, #f57c00 100%)' }}>
        <Grid container alignItems="center" spacing={2}>
          <Grid item xs={12} md={7}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ width: 72, height: 72, bgcolor: 'white', color: '#e65100', fontSize: '1.8rem', fontWeight: 700 }}>
                {user?.full_name?.charAt(0) || 'S'}
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight={700} color="white">
                  Dashboard Sukarelawan 🤝
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                  Halo, {user?.full_name}! Terima kasih sudah menjadi pahlawan kemanusiaan.
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
                  <Chip label={`${stats?.requests_need_help?.total_requests_need_help || 0} Perlu Bantuan`}
                    size="small" sx={{ bgcolor: 'rgba(255,255,255,0.25)', color: 'white', fontWeight: 600 }} />
                  {emergencyCount > 0 && (
                    <Chip icon={<Warning sx={{ color: 'white !important' }} />} label={`${emergencyCount} Darurat!`}
                      size="small" sx={{ bgcolor: '#c62828', color: 'white', fontWeight: 600 }} />
                  )}
                </Box>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={5}>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
              <Tooltip title="Refresh">
                <IconButton onClick={() => { setRefreshing(true); fetchAll(); }} sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}>
                  {refreshing ? <CircularProgress size={20} color="inherit" /> : <Refresh />}
                </IconButton>
              </Tooltip>
              <IconButton sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}>
                <Badge badgeContent={stats?.unread_notifications || 0} color="error">
                  <Notifications />
                </Badge>
              </IconButton>
              <Button variant="outlined" startIcon={<Logout />} onClick={() => { logout(); navigate('/'); }}
                sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.5)', '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' } }}>
                Logout
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {error && <Alert severity="warning" sx={{ mb: 2 }}>{error}</Alert>}

      {/* ALERT DARURAT */}
      {emergencyCount > 0 && (
        <Alert severity="error" sx={{ mb: 2 }} icon={<Warning />}>
          <Typography variant="subtitle2" fontWeight={700}>🚨 Ada {emergencyCount} Permintaan Darurat!</Typography>
          <Typography variant="body2">Segera koordinasikan dengan PMI dan pendonor yang tersedia.</Typography>
        </Alert>
      )}

      {/* STATS CARDS */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard title="Total Permintaan Aktif"
            value={stats?.requests_need_help?.total_requests_need_help ?? 0}
            subtitle="Perlu dikoordinasikan"
            icon={<Assignment sx={{ fontSize: 28, color: '#e65100' }} />} color="warning" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard title="Permintaan Darurat"
            value={stats?.requests_need_help?.emergency_requests ?? 0}
            subtitle="Prioritas tinggi"
            icon={<Warning sx={{ fontSize: 28, color: 'error.main' }} />} color="error" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard title="Stok Darah Kritis"
            value={bloodStocks.length}
            subtitle="Butuh segera diisi"
            icon={<Bloodtype sx={{ fontSize: 28, color: 'error.main' }} />} color="error" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard title="Notifikasi Baru"
            value={stats?.unread_notifications ?? 0}
            subtitle="Belum dibaca"
            icon={<Notifications sx={{ fontSize: 28, color: 'info.main' }} />} color="info" />
        </Grid>
      </Grid>

      {/* TABS */}
      <Paper sx={{ borderRadius: 2 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} variant="scrollable" scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tab icon={<TrendingUp />} iconPosition="start" label="Ringkasan" />
          <Tab icon={<Assignment />} iconPosition="start"
            label={<Badge badgeContent={emergencyCount} color="error" max={99}>Koordinasi Permintaan</Badge>} />
          <Tab icon={<LocalHospital />} iconPosition="start" label="Data Rumah Sakit" />
          <Tab icon={<Bloodtype />} iconPosition="start" label="Stok Darah Kritis" />
          <Tab icon={<Notifications />} iconPosition="start"
            label={<Badge badgeContent={stats?.unread_notifications || 0} color="error">Notifikasi</Badge>} />
        </Tabs>

        <Box sx={{ p: 3 }}>

          {/* TAB 0: RINGKASAN */}
          {tabValue === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" fontWeight={600} gutterBottom>Distribusi Urgensi Permintaan</Typography>
                <Paper variant="outlined" sx={{ p: 2, height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={urgencyData} dataKey="jumlah" nameKey="name" cx="50%" cy="50%" outerRadius={90}
                        label={({ name, value }) => `${name}: ${value}`}>
                        {urgencyData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="h6" fontWeight={600} gutterBottom>Permintaan per Status</Typography>
                <Paper variant="outlined" sx={{ p: 2, height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={['menunggu', 'diproses', 'dipenuhi', 'selesai'].map(s => ({
                      name: getStatusLabel(s),
                      jumlah: requests.filter(r => r.status === s).length
                    }))}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <RechartsTooltip />
                      <Bar dataKey="jumlah" name="Jumlah" fill="#e65100" />
                    </BarChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" fontWeight={600} gutterBottom>Aktivitas Terbaru</Typography>
                {activities.length === 0 ? (
                  <Alert severity="info">Belum ada aktivitas terbaru.</Alert>
                ) : (
                  <List dense>
                    {activities.slice(0, 8).map((act, i) => (
                      <ListItem key={i} divider>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: act.urgency === 'darurat' ? 'error.50' : 'warning.50', width: 36, height: 36 }}>
                            <Assignment color={act.urgency === 'darurat' ? 'error' : 'warning'} fontSize="small" />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={act.title || `Permintaan #${act.request_code || i + 1}`}
                          secondary={`${act.patient_name || '-'} • ${act.created_at ? new Date(act.created_at).toLocaleDateString('id-ID') : ''}`}
                        />
                        {act.urgency && <Chip label={act.urgency} size="small" color={getUrgencyColor(act.urgency)} />}
                      </ListItem>
                    ))}
                  </List>
                )}
              </Grid>
            </Grid>
          )}

          {/* TAB 1: KOORDINASI PERMINTAAN */}
          {tabValue === 1 && (
            <Box>
              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                <Typography variant="h6" fontWeight={600} sx={{ mr: 2 }}>Koordinasi Permintaan Donor</Typography>
                {['semua', 'darurat', 'tinggi', 'sedang', 'rendah'].map(u => (
                  <Chip key={u} label={u.charAt(0).toUpperCase() + u.slice(1)}
                    onClick={() => setFilterUrgency(u)}
                    color={filterUrgency === u ? getUrgencyColor(u) : 'default'}
                    variant={filterUrgency === u ? 'filled' : 'outlined'}
                    size="small" />
                ))}
              </Box>

              {filteredRequests.length === 0 ? (
                <Alert severity="success">Tidak ada permintaan aktif dengan filter ini.</Alert>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'grey.50' }}>
                        <TableCell><b>Kode</b></TableCell>
                        <TableCell><b>Pasien</b></TableCell>
                        <TableCell><b>Gol. Darah</b></TableCell>
                        <TableCell><b>Jumlah</b></TableCell>
                        <TableCell><b>Urgensi</b></TableCell>
                        <TableCell><b>RS / Kota</b></TableCell>
                        <TableCell><b>Tanggal</b></TableCell>
                        <TableCell><b>Detail</b></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredRequests.map((req, i) => (
                        <TableRow key={i} hover sx={{ bgcolor: req.urgency === 'darurat' ? 'error.50' : 'transparent' }}>
                          <TableCell><Typography variant="caption" fontFamily="monospace">{req.request_code || '-'}</Typography></TableCell>
                          <TableCell>{req.patient_name || '-'}</TableCell>
                          <TableCell>
                            <Chip icon={<Bloodtype fontSize="small" />} label={`${req.blood_type}${req.rhesus || ''}`} size="small" color="error" />
                          </TableCell>
                          <TableCell>{req.quantity} kantong</TableCell>
                          <TableCell>
                            <Chip label={req.urgency || '-'} size="small" color={getUrgencyColor(req.urgency)} />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{req.hospital_name || '-'}</Typography>
                            <Typography variant="caption" color="text.secondary">{req.city || '-'}</Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption">{req.created_at ? new Date(req.created_at).toLocaleDateString('id-ID') : '-'}</Typography>
                          </TableCell>
                          <TableCell>
                            <IconButton size="small" onClick={() => { setSelectedReq(req); setDetailOpen(true); }}>
                              <Visibility fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}

          {/* TAB 2: RUMAH SAKIT */}
          {tabValue === 2 && (
            <Box>
              <Typography variant="h6" fontWeight={600} gutterBottom>Data Rumah Sakit & PMI Mitra</Typography>
              {hospitals.length === 0 ? (
                <Alert severity="info">Data rumah sakit belum tersedia.</Alert>
              ) : (
                <Grid container spacing={2}>
                  {hospitals.map((h, i) => (
                    <Grid item xs={12} md={6} key={i}>
                      <Card variant="outlined">
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="subtitle1" fontWeight={600}>{h.name}</Typography>
                            <Chip label={h.is_active ? 'Aktif' : 'Tutup'} size="small" color={h.is_active ? 'success' : 'default'} />
                          </Box>
                          <Typography variant="body2" color="text.secondary">{h.address || '-'}</Typography>
                          <Typography variant="body2" color="text.secondary">{h.city}, {h.province}</Typography>
                          <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                            {h.phone && <Chip label={`📞 ${h.phone}`} size="small" variant="outlined" />}
                            {h.email && <Chip label={`✉️ ${h.email}`} size="small" variant="outlined" />}
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          )}

          {/* TAB 3: STOK KRITIS */}
          {tabValue === 3 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6" fontWeight={600}>Stok Darah Kritis (di bawah minimum)</Typography>
                <Chip label={`${bloodStocks.length} item kritis`} color="error" />
              </Box>
              {bloodStocks.length === 0 ? (
                <Alert severity="success" icon={<CheckCircle />}>Semua stok darah dalam kondisi aman.</Alert>
              ) : (
                <>
                  <Alert severity="error" sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" fontWeight={700}>⚠️ {bloodStocks.length} golongan darah dalam kondisi kritis!</Typography>
                    <Typography variant="body2">Koordinasikan dengan PMI untuk segera mengisi stok yang kritis.</Typography>
                  </Alert>
                  <Grid container spacing={2}>
                    {bloodStocks.map((stock, i) => (
                      <Grid item xs={6} sm={4} md={3} key={i}>
                        <Card variant="outlined" sx={{ textAlign: 'center', borderColor: 'error.main', borderWidth: 2 }}>
                          <CardContent>
                            <Typography variant="h5" fontWeight={700} color="error.main">
                              {stock.blood_type}{stock.rhesus}
                            </Typography>
                            <Typography variant="h4" fontWeight={800} color="error.main">{stock.quantity}</Typography>
                            <Typography variant="caption" color="text.secondary">kantong tersisa</Typography>
                            <Box sx={{ mt: 1 }}>
                              <Chip label="KRITIS" size="small" color="error" />
                            </Box>
                            {stock.hospital_name && (
                              <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.5 }}>
                                {stock.hospital_name}
                              </Typography>
                            )}
                            <LinearProgress variant="determinate"
                              value={Math.min((stock.quantity / (stock.minimum_stock || 10)) * 100, 100)}
                              color="error" sx={{ mt: 1, borderRadius: 2, height: 6 }} />
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </>
              )}
            </Box>
          )}

          {/* TAB 4: NOTIFIKASI */}
          {tabValue === 4 && (
            <Box>
              <Typography variant="h6" fontWeight={600} gutterBottom>Notifikasi</Typography>
              {notifications.length === 0 ? (
                <Alert severity="info">Tidak ada notifikasi.</Alert>
              ) : (
                <List>
                  {notifications.map((n, i) => (
                    <ListItem key={i} divider alignItems="flex-start"
                      sx={{ bgcolor: n.is_read ? 'transparent' : 'warning.50', borderRadius: 1, mb: 0.5 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: n.type === 'darurat' ? 'error.main' : 'warning.main', width: 36, height: 36 }}>
                          {n.type === 'darurat' ? <Warning fontSize="small" /> : <Info fontSize="small" />}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={<Typography variant="body2" fontWeight={n.is_read ? 400 : 700}>{n.title || n.message}</Typography>}
                        secondary={<Typography variant="caption">{n.created_at ? new Date(n.created_at).toLocaleString('id-ID') : ''}</Typography>}
                      />
                      {!n.is_read && <Chip label="Baru" size="small" color="warning" />}
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          )}

        </Box>
      </Paper>

      {/* DIALOG DETAIL */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#e65100', color: 'white' }}>Detail Permintaan Darah</DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {selectedReq && (
            <Grid container spacing={2}>
              {[
                { label: 'Kode', value: selectedReq.request_code || '-' },
                { label: 'Nama Pasien', value: selectedReq.patient_name || '-' },
                { label: 'Golongan Darah', value: `${selectedReq.blood_type}${selectedReq.rhesus || ''}` },
                { label: 'Jumlah Dibutuhkan', value: `${selectedReq.quantity} kantong` },
                { label: 'Urgensi', value: selectedReq.urgency || '-' },
                { label: 'Status', value: getStatusLabel(selectedReq.status) },
                { label: 'Rumah Sakit', value: selectedReq.hospital_name || '-' },
                { label: 'Kota', value: selectedReq.city || '-' },
                { label: 'Keterangan', value: selectedReq.notes || '-' },
                { label: 'Dibuat', value: selectedReq.created_at ? new Date(selectedReq.created_at).toLocaleString('id-ID') : '-' },
              ].map(({ label, value }) => (
                <Grid item xs={6} key={label}>
                  <Typography variant="caption" color="text.secondary">{label}</Typography>
                  <Typography variant="body2" fontWeight={500}>{value}</Typography>
                </Grid>
              ))}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailOpen(false)}>Tutup</Button>
        </DialogActions>
      </Dialog>

    </Container>
  );
};

export default DashboardSukarelawan;