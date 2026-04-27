import React, { useState, useEffect, useCallback } from 'react';
import {
  Container, Grid, Paper, Typography, Box, Avatar, Button,
  Card, CardContent, Chip, LinearProgress, Tabs, Tab,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, Badge, Alert, Divider, CircularProgress, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  List, ListItem, ListItemText, ListItemIcon, ListItemAvatar
} from '@mui/material';
import {
  Bloodtype, Favorite, Notifications, TrendingUp, Refresh,
  Logout, CheckCircle, Schedule, Assignment, History,
  LocalHospital, Warning, Info, Person, CalendarToday,
  Visibility, Done, PendingActions, EmojiEvents, Search
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  BarChart, Bar, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer
} from 'recharts';
import StatisticsCard from '../components/StatisticsCard';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Hitung hari sejak donasi terakhir
const daysSince = (dateStr) => {
  if (!dateStr) return null;
  const diff = Date.now() - new Date(dateStr).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};

// Pendonor bisa donor lagi setelah 56 hari (8 minggu)
const canDonateAgain = (lastDate) => {
  const days = daysSince(lastDate);
  if (days === null) return true;
  return days >= 56;
};

const DashboardPendonor = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [activities, setActivities] = useState([]);
  const [requests, setRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [error, setError] = useState('');
  const [selectedReq, setSelectedReq] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [respondLoading, setRespondLoading] = useState(false);
  const [respondSuccess, setRespondSuccess] = useState('');

  const fetchAll = useCallback(async () => {
    setError('');
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, chartRes, activityRes, requestRes, notifRes, hospitalRes] = await Promise.allSettled([
        axios.get(`${API_URL}/dashboard/stats`, { headers }),
        axios.get(`${API_URL}/dashboard/charts`, { headers }),
        axios.get(`${API_URL}/dashboard/recent-activities?limit=10`, { headers }),
        axios.get(`${API_URL}/requests/nearby`, { headers }),
        axios.get(`${API_URL}/dashboard/notifications/recent?limit=10`, { headers }),
        axios.get(`${API_URL}/hospitals?limit=5`, { headers }),
      ]);

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
      if (chartRes.status === 'fulfilled') setChartData(chartRes.value.data);
      if (activityRes.status === 'fulfilled') setActivities(activityRes.value.data || []);
      if (requestRes.status === 'fulfilled') setRequests(requestRes.value.data?.requests || requestRes.value.data || []);
      if (notifRes.status === 'fulfilled') setNotifications(notifRes.value.data?.notifications || notifRes.value.data || []);
      if (hospitalRes.status === 'fulfilled') setHospitals(hospitalRes.value.data?.hospitals || hospitalRes.value.data || []);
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

  const handleRespond = async (requestId) => {
    setRespondLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/requests/${requestId}/respond`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRespondSuccess('Berhasil merespons permintaan! Tim akan menghubungi Anda.');
      setDetailOpen(false);
      fetchAll();
    } catch (err) {
      setRespondSuccess('Gagal merespons: ' + (err.response?.data?.error || 'Coba lagi'));
    } finally {
      setRespondLoading(false);
    }
  };

  const getUrgencyColor = (u) => ({ darurat: 'error', tinggi: 'warning', sedang: 'info', rendah: 'success' }[u] || 'default');
  const getStatusColor = (s) => ({ menunggu: 'warning', diproses: 'info', dipenuhi: 'success', selesai: 'success', berhasil: 'success', ditolak: 'error' }[s] || 'default');
  const getStatusLabel = (s) => ({ menunggu: 'Menunggu', diproses: 'Diproses', dipenuhi: 'Dipenuhi', selesai: 'Selesai', berhasil: 'Berhasil', ditolak: 'Ditolak' }[s] || s);

  const lastDonation = stats?.donations?.last_donation_date;
  const bisa_donor = canDonateAgain(lastDonation);
  const hari_tunggu = lastDonation ? Math.max(0, 56 - (daysSince(lastDonation) || 0)) : 0;

  if (loading) return (
    <Container sx={{ py: 8, textAlign: 'center' }}>
      <CircularProgress color="error" size={60} />
      <Typography sx={{ mt: 2 }} color="text.secondary">Memuat dashboard...</Typography>
    </Container>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>

      {/* HEADER */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2, background: 'linear-gradient(135deg, #c62828 0%, #e53935 100%)' }}>
        <Grid container alignItems="center" spacing={2}>
          <Grid item xs={12} md={7}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ width: 72, height: 72, bgcolor: 'white', color: 'error.main', fontSize: '1.8rem', fontWeight: 700 }}>
                {user?.full_name?.charAt(0) || 'P'}
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight={700} color="white">
                  Halo, {user?.full_name}! 👋
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
                  <Chip icon={<Bloodtype sx={{ color: 'white !important' }} />} label={`Gol. Darah: ${user?.blood_type || '-'}${user?.rhesus || ''}`}
                    size="small" sx={{ bgcolor: 'rgba(255,255,255,0.25)', color: 'white', fontWeight: 600 }} />
                  <Chip icon={<EmojiEvents sx={{ color: 'white !important' }} />}
                    label={`${stats?.donations?.total_donations || 0} Kali Donor`}
                    size="small" sx={{ bgcolor: 'rgba(255,255,255,0.25)', color: 'white', fontWeight: 600 }} />
                  {bisa_donor
                    ? <Chip icon={<CheckCircle sx={{ color: 'white !important' }} />} label="Siap Donor" size="small" sx={{ bgcolor: '#2e7d32', color: 'white', fontWeight: 600 }} />
                    : <Chip icon={<Schedule sx={{ color: 'white !important' }} />} label={`Tunggu ${hari_tunggu} hari`} size="small" sx={{ bgcolor: '#f57c00', color: 'white', fontWeight: 600 }} />
                  }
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
                <Badge badgeContent={stats?.unread_notifications || 0} color="warning">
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
      {respondSuccess && <Alert severity={respondSuccess.startsWith('Gagal') ? 'error' : 'success'} sx={{ mb: 2 }} onClose={() => setRespondSuccess('')}>{respondSuccess}</Alert>}

      {/* STATS CARDS */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard title="Total Donasi" value={stats?.donations?.total_donations ?? 0}
            subtitle="Sepanjang waktu" icon={<Favorite sx={{ fontSize: 28, color: 'error.main' }} />} color="error" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard title="Kantong Darah" value={`${stats?.donations?.total_blood_donated ?? 0} kantong`}
            subtitle="Total disumbangkan" icon={<Bloodtype sx={{ fontSize: 28, color: 'warning.main' }} />} color="warning" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard title="Permintaan Cocok" value={stats?.nearby_requests ?? 0}
            subtitle={`Gol. darah ${user?.blood_type || '-'} dibutuhkan`} icon={<PendingActions sx={{ fontSize: 28, color: 'info.main' }} />} color="info" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard title="Nyawa Terselamatkan"
            value={Math.floor((stats?.donations?.total_donations || 0) * 3)}
            subtitle="Estimasi (1 donor = 3 nyawa)" icon={<EmojiEvents sx={{ fontSize: 28, color: 'success.main' }} />} color="success" />
        </Grid>
      </Grid>

      {/* STATUS DONOR */}
      {!bisa_donor && (
        <Alert severity="info" sx={{ mb: 3 }} icon={<Schedule />}>
          <Typography variant="subtitle2" fontWeight={600}>Jadwal Donor Berikutnya</Typography>
          <Typography variant="body2">
            Donasi terakhir: {lastDonation ? new Date(lastDonation).toLocaleDateString('id-ID') : '-'}.
            Kamu bisa donor lagi dalam <strong>{hari_tunggu} hari</strong> (setelah 56 hari dari donasi terakhir).
          </Typography>
        </Alert>
      )}
      {bisa_donor && stats?.donations?.total_donations > 0 && (
        <Alert severity="success" sx={{ mb: 3 }} icon={<CheckCircle />}>
          <Typography variant="subtitle2" fontWeight={600}>Kamu Siap Donor! 🎉</Typography>
          <Typography variant="body2">Kamu sudah bisa melakukan donasi darah. Cek permintaan di bawah dan segera bantu yang membutuhkan!</Typography>
        </Alert>
      )}

      {/* TABS */}
      <Paper sx={{ borderRadius: 2 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} variant="scrollable" scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tab icon={<TrendingUp />} iconPosition="start" label="Ringkasan" />
          <Tab icon={<Assignment />} iconPosition="start" label={<Badge badgeContent={requests.length} color="error" max={99}>Permintaan Cocok</Badge>} />
          <Tab icon={<History />} iconPosition="start" label="Riwayat Donasi" />
          <Tab icon={<LocalHospital />} iconPosition="start" label="RS Terdekat" />
          <Tab icon={<Notifications />} iconPosition="start" label={<Badge badgeContent={stats?.unread_notifications || 0} color="error">Notifikasi</Badge>} />
        </Tabs>

        <Box sx={{ p: 3 }}>

          {/* TAB 0: RINGKASAN */}
          {tabValue === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <Typography variant="h6" fontWeight={600} gutterBottom>Riwayat Donasi per Bulan</Typography>
                <Paper variant="outlined" sx={{ p: 2, height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData?.donation_history || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <RechartsTooltip />
                      <Legend />
                      <Area type="monotone" dataKey="donation_count" name="Jumlah Donasi" stroke="#c62828" fill="#ffcdd2" />
                    </AreaChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid>

              <Grid item xs={12} md={4}>
                <Typography variant="h6" fontWeight={600} gutterBottom>Info Profil Donor</Typography>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  {[
                    { icon: <Person />, label: 'Nama', value: user?.full_name },
                    { icon: <Bloodtype />, label: 'Gol. Darah', value: `${user?.blood_type || '-'}${user?.rhesus || ''}` },
                    { icon: <CalendarToday />, label: 'Donasi Terakhir', value: lastDonation ? new Date(lastDonation).toLocaleDateString('id-ID') : 'Belum pernah' },
                    { icon: <LocalHospital />, label: 'Kota', value: user?.city || '-' },
                    { icon: <EmojiEvents />, label: 'Total Donasi', value: `${stats?.donations?.total_donations || 0} kali` },
                  ].map(({ icon, label, value }) => (
                    <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                      <Box sx={{ color: 'error.main' }}>{icon}</Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">{label}</Typography>
                        <Typography variant="body2" fontWeight={500}>{value}</Typography>
                      </Box>
                    </Box>
                  ))}
                </Paper>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" fontWeight={600} gutterBottom>Aktivitas Terbaru</Typography>
                {activities.length === 0 ? (
                  <Alert severity="info">Belum ada aktivitas. Mulai donor sekarang!</Alert>
                ) : (
                  <List dense>
                    {activities.slice(0, 6).map((act, i) => (
                      <ListItem key={i} divider>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: act.type === 'donation' ? 'error.50' : 'info.50', width: 36, height: 36 }}>
                            {act.type === 'donation' ? <Bloodtype color="error" fontSize="small" /> : <Assignment color="info" fontSize="small" />}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={act.title || 'Aktivitas'}
                          secondary={new Date(act.donation_date || act.responded_at || act.created_at).toLocaleDateString('id-ID')}
                        />
                        <Chip label={getStatusLabel(act.status)} size="small" color={getStatusColor(act.status)} />
                      </ListItem>
                    ))}
                  </List>
                )}
              </Grid>
            </Grid>
          )}

          {/* TAB 1: PERMINTAAN COCOK */}
          {tabValue === 1 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={600}>
                  Permintaan Darah {user?.blood_type}{user?.rhesus} yang Membutuhkan
                </Typography>
                <Chip label={`${requests.length} permintaan`} color="error" />
              </Box>

              {requests.length === 0 ? (
                <Alert severity="success" icon={<CheckCircle />}>
                  Tidak ada permintaan darah {user?.blood_type || ''} yang aktif saat ini. Kamu akan diberitahu jika ada yang membutuhkan.
                </Alert>
              ) : (
                <Grid container spacing={2}>
                  {requests.map((req, i) => (
                    <Grid item xs={12} md={6} key={i}>
                      <Card variant="outlined" sx={{ borderColor: req.urgency === 'darurat' ? 'error.main' : 'divider', borderWidth: req.urgency === 'darurat' ? 2 : 1 }}>
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Chip icon={<Bloodtype />} label={`${req.blood_type}${req.rhesus || ''}`} color="error" size="small" />
                            <Chip label={req.urgency || 'sedang'} color={getUrgencyColor(req.urgency)} size="small" />
                          </Box>
                          <Typography variant="subtitle1" fontWeight={600}>{req.patient_name || 'Pasien'}</Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {req.hospital_name || 'Rumah Sakit'} • {req.city || '-'}
                          </Typography>
                          <Typography variant="body2">
                            Dibutuhkan: <strong>{req.quantity} kantong</strong>
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {req.created_at ? new Date(req.created_at).toLocaleDateString('id-ID') : ''}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                            <Button variant="contained" color="error" size="small" fullWidth
                              disabled={!bisa_donor || respondLoading}
                              onClick={() => { setSelectedReq(req); setDetailOpen(true); }}>
                              {bisa_donor ? 'Saya Bisa Donor' : `Tunggu ${hari_tunggu} Hari`}
                            </Button>
                            <Button variant="outlined" size="small" onClick={() => { setSelectedReq(req); setDetailOpen(true); }}>
                              <Visibility fontSize="small" />
                            </Button>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          )}

          {/* TAB 2: RIWAYAT DONASI */}
          {tabValue === 2 && (
            <Box>
              <Typography variant="h6" fontWeight={600} gutterBottom>Riwayat Donasi Darah</Typography>
              {activities.filter(a => a.type === 'donation').length === 0 ? (
                <Alert severity="info">Belum ada riwayat donasi. Ayo mulai donor dan selamatkan nyawa!</Alert>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'grey.50' }}>
                        <TableCell><b>Tanggal</b></TableCell>
                        <TableCell><b>Golongan Darah</b></TableCell>
                        <TableCell><b>Jumlah</b></TableCell>
                        <TableCell><b>Status</b></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {activities.filter(a => a.type === 'donation').map((item, i) => (
                        <TableRow key={i} hover>
                          <TableCell>{new Date(item.donation_date || item.created_at).toLocaleDateString('id-ID')}</TableCell>
                          <TableCell>
                            <Chip icon={<Bloodtype fontSize="small" />} label={`${item.blood_type}${item.rhesus || ''}`} size="small" color="error" />
                          </TableCell>
                          <TableCell>{item.quantity || 1} kantong</TableCell>
                          <TableCell>
                            <Chip label={getStatusLabel(item.status)} size="small" color={getStatusColor(item.status)} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}

          {/* TAB 3: RS TERDEKAT */}
          {tabValue === 3 && (
            <Box>
              <Typography variant="h6" fontWeight={600} gutterBottom>Rumah Sakit & PMI Terdekat</Typography>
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
                          {h.phone && <Typography variant="body2" sx={{ mt: 1 }}>📞 {h.phone}</Typography>}
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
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
                      sx={{ bgcolor: n.is_read ? 'transparent' : 'error.50', borderRadius: 1, mb: 0.5 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: n.type === 'darurat' ? 'error.main' : 'info.main', width: 36, height: 36 }}>
                          {n.type === 'darurat' ? <Warning fontSize="small" /> : <Info fontSize="small" />}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={<Typography variant="body2" fontWeight={n.is_read ? 400 : 700}>{n.title || n.message}</Typography>}
                        secondary={n.message && n.title ? n.message : ''}
                      />
                      {!n.is_read && <Chip label="Baru" size="small" color="error" />}
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          )}

        </Box>
      </Paper>

      {/* DIALOG DETAIL PERMINTAAN */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: 'error.main', color: 'white' }}>Detail Permintaan Darah</DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {selectedReq && (
            <Grid container spacing={2}>
              {[
                { label: 'Kode', value: selectedReq.request_code || '-' },
                { label: 'Pasien', value: selectedReq.patient_name || '-' },
                { label: 'Golongan Darah', value: `${selectedReq.blood_type}${selectedReq.rhesus || ''}` },
                { label: 'Jumlah', value: `${selectedReq.quantity} kantong` },
                { label: 'Urgensi', value: selectedReq.urgency || '-' },
                { label: 'Rumah Sakit', value: selectedReq.hospital_name || '-' },
                { label: 'Kota', value: selectedReq.city || '-' },
                { label: 'Keterangan', value: selectedReq.notes || '-' },
              ].map(({ label, value }) => (
                <Grid item xs={6} key={label}>
                  <Typography variant="caption" color="text.secondary">{label}</Typography>
                  <Typography variant="body2" fontWeight={500}>{value}</Typography>
                </Grid>
              ))}
            </Grid>
          )}
          {!bisa_donor && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Kamu belum bisa donor. Tunggu <strong>{hari_tunggu} hari</strong> lagi.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailOpen(false)}>Tutup</Button>
          {bisa_donor && (
            <Button variant="contained" color="error" disabled={respondLoading}
              onClick={() => handleRespond(selectedReq?.id)}>
              {respondLoading ? <CircularProgress size={20} color="inherit" /> : 'Konfirmasi Saya Bisa Donor'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

    </Container>
  );
};

export default DashboardPendonor;