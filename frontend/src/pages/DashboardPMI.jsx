import React, { useState, useEffect, useCallback } from 'react';
import {
  Container, Grid, Paper, Typography, Box, Avatar, Button,
  Card, CardContent, Chip, LinearProgress, Tabs, Tab,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, Badge, Alert, Divider, CircularProgress, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  FormControl, InputLabel, Select, MenuItem, List, ListItem,
  ListItemText, ListItemIcon, ListItemAvatar
} from '@mui/material';
import {
  Bloodtype, Group, LocalHospital, Warning, CheckCircle,
  Notifications, TrendingUp, Refresh, Logout, Person,
  MoreVert, Visibility, Edit, Cancel, Schedule, Assignment,
  BarChart as BarChartIcon, PieChart as PieChartIcon,
  Dashboard as DashboardIcon, Inventory, ErrorOutline,
  PendingActions, Done, Search, FilterList
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import StatisticsCard from '../components/StatisticsCard';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const COLORS = ['#c62828', '#e53935', '#ef5350', '#e57373', '#ffcdd2', '#b71c1c', '#d32f2f', '#f44336'];

const DashboardPMI = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({ 
    donors: { total_donors: 1200 }, 
    blood_stock: { total_stock: 450 },
    requests: { pending_requests: 12 }
  });
  const [chartData, setChartData] = useState(null);
  const [activities, setActivities] = useState([]);
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [bloodStocks, setBloodStocks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const fetchAll = useCallback(async () => {
    setError('');
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, chartRes, activityRes, requestRes, userRes, stockRes, notifRes] = await Promise.allSettled([
        axios.get(`${API_URL}/dashboard/stats`, { headers }),
        axios.get(`${API_URL}/dashboard/charts`, { headers }),
        axios.get(`${API_URL}/dashboard/recent-activities?limit=10`, { headers }),
        axios.get(`${API_URL}/requests?limit=20`, { headers }),
        axios.get(`${API_URL}/users?limit=20`, { headers }),
        axios.get(`${API_URL}/blood-stock`, { headers }),
        axios.get(`${API_URL}/dashboard/notifications/recent?limit=10`, { headers }),
      ]);

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
      if (chartRes.status === 'fulfilled') setChartData(chartRes.value.data);
      if (activityRes.status === 'fulfilled') setActivities(activityRes.value.data?.activities || activityRes.value.data || []);
      if (requestRes.status === 'fulfilled') setRequests(requestRes.value.data?.requests || requestRes.value.data || []);
      if (userRes.status === 'fulfilled') setUsers(userRes.value.data?.users || userRes.value.data || []);
      if (stockRes.status === 'fulfilled') setBloodStocks(stockRes.value.data?.stocks || stockRes.value.data || []);
      if (notifRes.status === 'fulfilled') setNotifications(notifRes.value.data?.notifications || notifRes.value.data || []);

    } catch (err) {
      setError('Gagal memuat sebagian data. Pastikan backend berjalan.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (user.role !== 'pmi' && user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchAll();
  }, [user, navigate, fetchAll]);

  const handleRefresh = () => { setRefreshing(true); fetchAll(); };
  const handleLogout = () => { logout(); navigate('/'); };

  const getUrgencyColor = (u) => ({ darurat: 'error', tinggi: 'warning', sedang: 'info', rendah: 'success' }[u] || 'default');
  const getStatusColor = (s) => ({ menunggu: 'warning', diproses: 'info', dipenuhi: 'success', selesai: 'success', ditolak: 'error', dibatalkan: 'default' }[s] || 'default');
  const getStatusLabel = (s) => ({ menunggu: 'Menunggu', diproses: 'Diproses', dipenuhi: 'Dipenuhi', selesai: 'Selesai', ditolak: 'Ditolak', dibatalkan: 'Dibatalkan' }[s] || s);
  const getStockColor = (qty) => qty < 10 ? 'error' : qty < 30 ? 'warning' : 'success';

  const filteredRequests = requests.filter(r => {
    const matchStatus = filterStatus === 'semua' || r.status === filterStatus;
    const matchSearch = !searchQuery || r.blood_type?.toLowerCase().includes(searchQuery.toLowerCase()) || r.patient_name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  if (loading) return (
    <Container maxWidth="xl" sx={{ py: 8, textAlign: 'center' }}>
      <CircularProgress color="error" size={60} />
      <Typography sx={{ mt: 2 }} color="text.secondary">Memuat Dashboard PMI...</Typography>
    </Container>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>

      {/* Header */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2, background: 'linear-gradient(135deg, #c62828 0%, #b71c1c 100%)' }}>
        <Grid container alignItems="center" spacing={2}>
          <Grid item xs={12} md={7}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ width: 70, height: 70, bgcolor: 'white', color: 'error.main', fontSize: '1.8rem', fontWeight: 700 }}>
                {user?.full_name?.charAt(0) || 'P'}
              </Avatar>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700, color: 'white' }}>
                  Dashboard PMI
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                  Halo, {user?.full_name} — {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </Typography>
                {stats?.unread_notifications > 0 && (
                  <Chip label={`${stats.unread_notifications} notifikasi baru`} size="small" sx={{ mt: 0.5, bgcolor: 'white', color: 'error.main', fontWeight: 600 }} />
                )}
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={5}>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: { xs: 'flex-start', md: 'flex-end' }, flexWrap: 'wrap' }}>
              <Tooltip title="Refresh Data">
                <IconButton onClick={handleRefresh} sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}>
                  {refreshing ? <CircularProgress size={20} color="inherit" /> : <Refresh />}
                </IconButton>
              </Tooltip>
              <IconButton sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}>
                <Badge badgeContent={stats?.unread_notifications || 0} color="warning">
                  <Notifications />
                </Badge>
              </IconButton>
              <Button variant="outlined" startIcon={<Logout />} onClick={handleLogout}
                sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.5)', '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' } }}>
                Logout
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {error && <Alert severity="warning" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Stat Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard
            title="Total Pendonor"
            value={stats?.donors?.total_donors ?? '-'}
            subtitle={`${stats?.donors?.verified_donors ?? 0} terverifikasi`}
            icon={<Group sx={{ fontSize: 28, color: 'error.main' }} />}
            color="error"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard
            title="Stok Darah Kritis"
            value={stats?.blood_stock?.critical_stock_items ?? '-'}
            subtitle={`Total stok: ${stats?.blood_stock?.total_stock ?? 0} kantong`}
            icon={<ErrorOutline sx={{ fontSize: 28, color: 'warning.main' }} />}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard
            title="Permintaan Menunggu"
            value={stats?.requests?.pending_requests ?? '-'}
            subtitle={`${stats?.requests?.emergency_requests ?? 0} darurat`}
            icon={<PendingActions sx={{ fontSize: 28, color: 'info.main' }} />}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatisticsCard
            title="Permintaan Selesai"
            value={stats?.requests?.completed_requests ?? '-'}
            subtitle={`Total 30 hari: ${stats?.requests?.total_requests ?? 0}`}
            icon={<Done sx={{ fontSize: 28, color: 'success.main' }} />}
            color="success"
          />
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ borderRadius: 2, mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} variant="scrollable" scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tab icon={<DashboardIcon />} iconPosition="start" label="Ringkasan" />
          <Tab icon={<Bloodtype />} iconPosition="start" label="Stok Darah" />
          <Tab icon={<Assignment />} iconPosition="start" label="Permintaan" />
          <Tab icon={<Group />} iconPosition="start" label="Pengguna" />
          <Tab icon={<BarChartIcon />} iconPosition="start" label="Statistik" />
          <Tab icon={<Notifications />} iconPosition="start" label="Notifikasi" />
        </Tabs>

        <Box sx={{ p: 3 }}>

          {/* ===== TAB 0: RINGKASAN ===== */}
          {tabValue === 0 && (
            <Grid container spacing={3}>
              {/* Grafik tren bulanan */}
              <Grid item xs={12} md={8}>
                <Typography variant="h6" gutterBottom fontWeight={600}>Tren Permintaan Darah (6 Bulan)</Typography>
                <Paper variant="outlined" sx={{ p: 2, height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData?.monthly_trend || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <RechartsTooltip />
                      <Legend />
                      <Area type="monotone" dataKey="total_requests" name="Total Permintaan" stroke="#c62828" fill="#ffcdd2" />
                      <Area type="monotone" dataKey="completed_requests" name="Selesai" stroke="#2e7d32" fill="#c8e6c9" />
                    </AreaChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid>

              {/* Distribusi stok darah */}
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom fontWeight={600}>Distribusi Stok Darah</Typography>
                <Paper variant="outlined" sx={{ p: 2, height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={chartData?.blood_stock || []} dataKey="total_quantity" nameKey="name"
                        cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`}>
                        {(chartData?.blood_stock || []).map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid>

              {/* Stok Kritis Alert */}
              {bloodStocks.filter(s => s.quantity < 10).length > 0 && (
                <Grid item xs={12}>
                  <Alert severity="error" icon={<Warning />}>
                    <Typography variant="subtitle2" fontWeight={600}>⚠️ Stok Darah Kritis!</Typography>
                    <Typography variant="body2">
                      {bloodStocks.filter(s => s.quantity < 10).map(s => `${s.blood_type}${s.rhesus} (${s.quantity} kantong)`).join(' • ')}
                    </Typography>
                  </Alert>
                </Grid>
              )}

              {/* Aktivitas terbaru */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom fontWeight={600}>Aktivitas Terbaru</Typography>
                {activities.length === 0 ? (
                  <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>Belum ada aktivitas</Typography>
                ) : (
                  <List dense>
                    {activities.slice(0, 8).map((act, i) => (
                      <ListItem key={i} divider>
                        <ListItemIcon>
                          <Assignment color="action" fontSize="small" />
                        </ListItemIcon>
                        <ListItemText
                          primary={act.title || act.type || 'Aktivitas'}
                          secondary={`${act.code || ''} • ${new Date(act.created_at).toLocaleString('id-ID')}`}
                        />
                        <Chip label={getStatusLabel(act.status)} size="small" color={getStatusColor(act.status)} />
                      </ListItem>
                    ))}
                  </List>
                )}
              </Grid>
            </Grid>
          )}

          {/* ===== TAB 1: STOK DARAH ===== */}
          {tabValue === 1 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" fontWeight={600}>Stok Darah per Golongan</Typography>
                  <Chip icon={<Inventory />} label={`Total: ${bloodStocks.reduce((a, b) => a + (b.quantity || 0), 0)} kantong`} color="primary" />
                </Box>

                {bloodStocks.length === 0 ? (
                  <Alert severity="info">Data stok darah belum tersedia.</Alert>
                ) : (
                  <>
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                      {bloodStocks.map((stock, i) => (
                        <Grid item xs={6} sm={4} md={3} key={i}>
                          <Card variant="outlined" sx={{ textAlign: 'center', borderColor: stock.quantity < 10 ? 'error.main' : stock.quantity < 30 ? 'warning.main' : 'success.main', borderWidth: 2 }}>
                            <CardContent sx={{ py: 2 }}>
                              <Typography variant="h5" fontWeight={700} color={`${getStockColor(stock.quantity)}.main`}>
                                {stock.blood_type}{stock.rhesus}
                              </Typography>
                              <Typography variant="h4" fontWeight={800}>{stock.quantity}</Typography>
                              <Typography variant="caption" color="text.secondary">kantong</Typography>
                              <Box sx={{ mt: 1 }}>
                                <Chip
                                  size="small"
                                  label={stock.quantity < 10 ? 'Kritis' : stock.quantity < 30 ? 'Rendah' : 'Aman'}
                                  color={getStockColor(stock.quantity)}
                                />
                              </Box>
                              <LinearProgress
                                variant="determinate"
                                value={Math.min((stock.quantity / 50) * 100, 100)}
                                color={getStockColor(stock.quantity)}
                                sx={{ mt: 1, borderRadius: 2, height: 6 }}
                              />
                            </CardContent>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>

                    <Paper variant="outlined" sx={{ p: 2, height: 300 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={bloodStocks.map(s => ({ name: `${s.blood_type}${s.rhesus}`, stok: s.quantity, minimum: s.minimum_stock || 10 }))}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <RechartsTooltip />
                          <Legend />
                          <Bar dataKey="stok" name="Stok Saat Ini" fill="#c62828" />
                          <Bar dataKey="minimum" name="Stok Minimum" fill="#ffcdd2" />
                        </BarChart>
                      </ResponsiveContainer>
                    </Paper>
                  </>
                )}
              </Grid>
            </Grid>
          )}

          {/* ===== TAB 2: PERMINTAAN ===== */}
          {tabValue === 2 && (
            <Box>
              {/* Filter & Search */}
              <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
                <TextField
                  size="small" placeholder="Cari nama / golongan darah..."
                  value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{ startAdornment: <Search fontSize="small" sx={{ mr: 1, color: 'action.active' }} /> }}
                  sx={{ minWidth: 220 }}
                />
                <FormControl size="small" sx={{ minWidth: 160 }}>
                  <InputLabel>Filter Status</InputLabel>
                  <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} label="Filter Status">
                    <MenuItem value="semua">Semua</MenuItem>
                    <MenuItem value="menunggu">Menunggu</MenuItem>
                    <MenuItem value="diproses">Diproses</MenuItem>
                    <MenuItem value="dipenuhi">Dipenuhi</MenuItem>
                    <MenuItem value="ditolak">Ditolak</MenuItem>
                  </Select>
                </FormControl>
                <Chip label={`${filteredRequests.length} permintaan`} variant="outlined" />
              </Box>

              {filteredRequests.length === 0 ? (
                <Alert severity="info">Tidak ada permintaan yang sesuai filter.</Alert>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'grey.50' }}>
                        <TableCell><b>Kode</b></TableCell>
                        <TableCell><b>Pasien</b></TableCell>
                        <TableCell><b>Golongan Darah</b></TableCell>
                        <TableCell><b>Jumlah</b></TableCell>
                        <TableCell><b>Urgensi</b></TableCell>
                        <TableCell><b>Status</b></TableCell>
                        <TableCell><b>Tanggal</b></TableCell>
                        <TableCell><b>Aksi</b></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredRequests.map((req, i) => (
                        <TableRow key={i} hover>
                          <TableCell><Typography variant="caption" fontFamily="monospace">{req.request_code || '-'}</Typography></TableCell>
                          <TableCell>{req.patient_name || req.requester_name || '-'}</TableCell>
                          <TableCell>
                            <Chip icon={<Bloodtype fontSize="small" />} label={`${req.blood_type}${req.rhesus || ''}`} size="small" color="error" />
                          </TableCell>
                          <TableCell>{req.quantity} kantong</TableCell>
                          <TableCell>
                            <Chip label={req.urgency || '-'} size="small" color={getUrgencyColor(req.urgency)} />
                          </TableCell>
                          <TableCell>
                            <Chip label={getStatusLabel(req.status)} size="small" color={getStatusColor(req.status)} />
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption">{req.created_at ? new Date(req.created_at).toLocaleDateString('id-ID') : '-'}</Typography>
                          </TableCell>
                          <TableCell>
                            <Tooltip title="Detail">
                              <IconButton size="small" onClick={() => { setSelectedRequest(req); setDetailOpen(true); }}>
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}

          {/* ===== TAB 3: PENGGUNA ===== */}
          {tabValue === 3 && (
            <Box>
              <Typography variant="h6" fontWeight={600} gutterBottom>Daftar Pengguna Terdaftar</Typography>
              {users.length === 0 ? (
                <Alert severity="info">Data pengguna belum tersedia.</Alert>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'grey.50' }}>
                        <TableCell><b>Nama</b></TableCell>
                        <TableCell><b>Email</b></TableCell>
                        <TableCell><b>Role</b></TableCell>
                        <TableCell><b>Golongan Darah</b></TableCell>
                        <TableCell><b>Kota</b></TableCell>
                        <TableCell><b>Status</b></TableCell>
                        <TableCell><b>Terdaftar</b></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {users.map((u, i) => (
                        <TableRow key={i} hover>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Avatar sx={{ width: 28, height: 28, bgcolor: 'error.main', fontSize: '0.75rem' }}>
                                {u.full_name?.charAt(0) || '?'}
                              </Avatar>
                              <Typography variant="body2">{u.full_name || '-'}</Typography>
                            </Box>
                          </TableCell>
                          <TableCell><Typography variant="caption">{u.email}</Typography></TableCell>
                          <TableCell>
                            <Chip label={u.role} size="small" color={u.role === 'pmi' ? 'error' : u.role === 'pendonor' ? 'success' : 'default'} />
                          </TableCell>
                          <TableCell>
                            {u.blood_type ? <Chip icon={<Bloodtype fontSize="small" />} label={`${u.blood_type}${u.rhesus || ''}`} size="small" color="error" variant="outlined" /> : '-'}
                          </TableCell>
                          <TableCell>{u.city || '-'}</TableCell>
                          <TableCell>
                            <Chip label={u.is_active ? 'Aktif' : 'Nonaktif'} size="small" color={u.is_active ? 'success' : 'default'} />
                          </TableCell>
                          <TableCell><Typography variant="caption">{u.created_at ? new Date(u.created_at).toLocaleDateString('id-ID') : '-'}</Typography></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}

          {/* ===== TAB 4: STATISTIK ===== */}
          {tabValue === 4 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" fontWeight={600} gutterBottom>Tren Permintaan Bulanan</Typography>
                <Paper variant="outlined" sx={{ p: 2, height: 350 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData?.monthly_trend || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <RechartsTooltip />
                      <Legend />
                      <Line type="monotone" dataKey="total_requests" name="Total Permintaan" stroke="#c62828" strokeWidth={2} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="completed_requests" name="Selesai" stroke="#2e7d32" strokeWidth={2} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="h6" fontWeight={600} gutterBottom>Stok per Golongan Darah</Typography>
                <Paper variant="outlined" sx={{ p: 2, height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bloodStocks.map(s => ({ name: `${s.blood_type}${s.rhesus}`, jumlah: s.quantity }))}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <RechartsTooltip />
                      <Bar dataKey="jumlah" name="Stok (kantong)" fill="#c62828">
                        {bloodStocks.map((s, i) => <Cell key={i} fill={s.quantity < 10 ? '#b71c1c' : s.quantity < 30 ? '#f57c00' : '#2e7d32'} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="h6" fontWeight={600} gutterBottom>Ringkasan Data</Typography>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  {[
                    { label: 'Total Pendonor', value: stats?.donors?.total_donors ?? '-', color: 'error' },
                    { label: 'Pendonor Terverifikasi', value: stats?.donors?.verified_donors ?? '-', color: 'success' },
                    { label: 'Total Rumah Sakit Aktif', value: stats?.total_hospitals ?? '-', color: 'info' },
                    { label: 'Total Stok Darah', value: `${stats?.blood_stock?.total_stock ?? '-'} kantong`, color: 'warning' },
                    { label: 'Permintaan Darurat (30 hari)', value: stats?.requests?.emergency_requests ?? '-', color: 'error' },
                    { label: 'Permintaan Selesai (30 hari)', value: stats?.requests?.completed_requests ?? '-', color: 'success' },
                  ].map((item, i) => (
                    <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: i < 5 ? '1px solid' : 'none', borderColor: 'divider' }}>
                      <Typography variant="body2" color="text.secondary">{item.label}</Typography>
                      <Typography variant="body2" fontWeight={600} color={`${item.color}.main`}>{item.value}</Typography>
                    </Box>
                  ))}
                </Paper>
              </Grid>
            </Grid>
          )}

          {/* ===== TAB 5: NOTIFIKASI ===== */}
          {tabValue === 5 && (
            <Box>
              <Typography variant="h6" fontWeight={600} gutterBottom>Notifikasi Terbaru</Typography>
              {notifications.length === 0 ? (
                <Alert severity="info">Tidak ada notifikasi.</Alert>
              ) : (
                <List>
                  {notifications.map((notif, i) => (
                    <ListItem key={i} divider alignItems="flex-start"
                      sx={{ bgcolor: notif.is_read ? 'transparent' : 'error.50', borderRadius: 1, mb: 0.5 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: notif.type === 'darurat' ? 'error.main' : 'info.main', width: 36, height: 36 }}>
                          {notif.type === 'darurat' ? <Warning fontSize="small" /> : <Notifications fontSize="small" />}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={<Typography variant="body2" fontWeight={notif.is_read ? 400 : 600}>{notif.title || notif.message}</Typography>}
                        secondary={<Typography variant="caption" color="text.secondary">{notif.created_at ? new Date(notif.created_at).toLocaleString('id-ID') : ''}</Typography>}
                      />
                      {!notif.is_read && <Chip label="Baru" size="small" color="error" />}
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          )}

        </Box>
      </Paper>

      {/* Dialog Detail Permintaan */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: 'error.main', color: 'white' }}>
          Detail Permintaan Darah
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {selectedRequest && (
            <Grid container spacing={2}>
              {[
                { label: 'Kode Permintaan', value: selectedRequest.request_code || '-' },
                { label: 'Nama Pasien', value: selectedRequest.patient_name || selectedRequest.requester_name || '-' },
                { label: 'Golongan Darah', value: `${selectedRequest.blood_type}${selectedRequest.rhesus || ''}` },
                { label: 'Jumlah', value: `${selectedRequest.quantity} kantong` },
                { label: 'Urgensi', value: selectedRequest.urgency || '-' },
                { label: 'Status', value: getStatusLabel(selectedRequest.status) },
                { label: 'Rumah Sakit', value: selectedRequest.hospital_name || '-' },
                { label: 'Keterangan', value: selectedRequest.notes || selectedRequest.description || '-' },
                { label: 'Tanggal Dibuat', value: selectedRequest.created_at ? new Date(selectedRequest.created_at).toLocaleString('id-ID') : '-' },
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

export default DashboardPMI;