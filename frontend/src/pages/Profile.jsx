import React, { useState, useEffect } from 'react';
import {
  Person,
  Email,
  Phone,
  LocationOn,
  Bloodtype,
  Favorite,
  CalendarToday,
  Edit,
  Save,
  Cancel,
  Verified,
  Share,
  QrCode,
  Download,
  History,
  EmojiEvents as Medal,
  Star,
  Info
} from '@mui/icons-material';
import {
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  const [profileData, setProfileData] = useState({
    fullName: '',
    email: '',
    phone: '',
    bloodType: '',
    rhesus: '',
    birthDate: '',
    gender: '',
    weight: '',
    height: '',
    address: '',
    city: '',
    province: '',
    postalCode: '',
    emergencyContact: '',
    emergencyPhone: '',
    medicalHistory: '',
    allergies: ''
  });

  const [achievements, setAchievements] = useState([
    { id: 1, title: 'Donor Pemula', description: 'Donor darah pertama', icon: '🩸', date: '2023-01-15', achieved: true },
    { id: 2, title: 'Donor Rutin', description: 'Donor 3 bulan berturut-turut', icon: '📅', date: '2023-04-15', achieved: true },
    { id: 3, title: 'Pahlawan Darah', description: 'Mencapai 10 donor', icon: '🏆', date: '2023-12-10', achieved: true },
    { id: 4, title: 'Donor Platinum', description: 'Mencapai 25 donor', icon: '💎', date: '', achieved: false },
    { id: 5, title: 'Rhesus Negatif', description: 'Donor untuk rhesus negatif', icon: '🆎', date: '', achieved: false }
  ]);

  const [donationStats, setDonationStats] = useState({
    total: 12,
    thisYear: 4,
    lastDonation: '2024-01-15',
    nextEligible: '2024-04-15',
    hospitals: ['PMI Jakarta Pusat', 'RSUD Tarakan', 'RS Siloam'],
    savedLives: 36
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchProfileData();
  }, [user, navigate]);

  const fetchProfileData = async () => {
    setLoading(true);
    // Mock API call
    setTimeout(() => {
      setProfileData({
        fullName: user?.full_name || 'John Doe',
        email: user?.email || 'john@example.com',
        phone: '081234567890',
        bloodType: 'A+',
        rhesus: 'positif',
        birthDate: '1990-01-01',
        gender: 'L',
        weight: '70',
        height: '175',
        address: 'Jl. Contoh No. 123',
        city: 'Jakarta Selatan',
        province: 'DKI Jakarta',
        postalCode: '12345',
        emergencyContact: 'Jane Doe',
        emergencyPhone: '081234567891',
        medicalHistory: 'Tidak ada riwayat penyakit serius',
        allergies: 'Tidak ada alergi'
      });
      setLoading(false);
    }, 1000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData({
      ...profileData,
      [name]: value
    });
  };

  const handleSave = () => {
    setEditMode(false);
    setSnackbar({
      open: true,
      message: 'Profil berhasil diperbarui',
      severity: 'success'
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Profil Donor Darah',
          text: `Saya adalah donor darah ${profileData.bloodType} (${profileData.rhesus}). Bergabunglah menjadi pahlawan!`,
          url: window.location.href
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      setSnackbar({
        open: true,
        message: 'Link profil disalin',
        severity: 'success'
      });
    }
  };

  const getNextDonationDate = () => {
    const last = new Date(donationStats.lastDonation);
    last.setMonth(last.getMonth() + 3);
    return last.toLocaleDateString('id-ID');
  };

  const canDonate = () => {
    const last = new Date(donationStats.lastDonation);
    const next = new Date(last);
    next.setMonth(next.getMonth() + 3);
    return new Date() >= next;
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2, textAlign: 'center' }}>Memuat profil...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Profile Header */}
      <Paper elevation={3} sx={{ p: 4, mb: 4, borderRadius: 2 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={4} sx={{ textAlign: 'center' }}>
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              badgeContent={
                <Tooltip title="Terverifikasi">
                  <Verified color="primary" sx={{ fontSize: 30, bgcolor: 'white', borderRadius: '50%' }} />
                </Tooltip>
              }
            >
              <Avatar 
                sx={{ 
                  width: 150, 
                  height: 150, 
                  mx: 'auto',
                  bgcolor: 'primary.main',
                  fontSize: '4rem',
                  border: '4px solid',
                  borderColor: 'primary.main'
                }}
              >
                {profileData.fullName.charAt(0)}
              </Avatar>
            </Badge>
            
            <Box sx={{ mt: 2 }}>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                {profileData.fullName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ID Donor: PMI-2024-{user?.id || '0001'}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', mt: 2 }}>
              <Chip 
                icon={<Bloodtype />} 
                label={`${profileData.bloodType} (${profileData.rhesus})`}
                color="primary"
              />
              <Chip 
                icon={<Favorite />} 
                label={`${donationStats.total} Donasi`}
                color="success"
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', mt: 2 }}>
              <Tooltip title="Edit Profil">
                <IconButton color="primary" onClick={() => setEditMode(true)}>
                  <Edit />
                </IconButton>
              </Tooltip>
              <Tooltip title="Bagikan Profil">
                <IconButton color="primary" onClick={handleShare}>
                  <Share />
                </IconButton>
              </Tooltip>
              <Tooltip title="Tampilkan QR">
                <IconButton color="primary" onClick={() => setShowQR(true)}>
                  <QrCode />
                </IconButton>
              </Tooltip>
              <Tooltip title="Prestasi">
                <IconButton color="primary" onClick={() => setShowAchievements(true)}>
                  <Medal />
                </IconButton>
              </Tooltip>
            </Box>
          </Grid>

          <Grid item xs={12} md={8}>
            <Typography variant="h6" gutterBottom>
              Informasi Kontak
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Email color="action" />
                  <Typography variant="body2">{profileData.email}</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Phone color="action" />
                  <Typography variant="body2">{profileData.phone}</Typography>
                </Box>
              </Grid>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <LocationOn color="action" />
                  <Typography variant="body2">
                    {profileData.address}, {profileData.city}, {profileData.province} {profileData.postalCode}
                  </Typography>
                </Box>
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6" gutterBottom>
              Statistik Donor
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6} sm={3}>
                <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="primary">{donationStats.total}</Typography>
                  <Typography variant="caption">Total Donasi</Typography>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="success">{donationStats.savedLives}</Typography>
                  <Typography variant="caption">Nyawa Terselamatkan</Typography>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="warning">{donationStats.thisYear}</Typography>
                  <Typography variant="caption">Tahun Ini</Typography>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="info">
                    {canDonate() ? 'Siap' : 'Tunggu'}
                  </Typography>
                  <Typography variant="caption">Status Donor</Typography>
                </Card>
              </Grid>
            </Grid>

            <Box sx={{ mt: 2 }}>
              <Alert 
                severity={canDonate() ? 'success' : 'info'}
                sx={{ mt: 2 }}
              >
                {canDonate() 
                  ? 'Anda sudah dapat melakukan donor darah. Cari jadwal donor terdekat!'
                  : `Donor berikutnya dapat dilakukan pada ${getNextDonationDate()}`
                }
              </Alert>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Detailed Information */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Informasi Pribadi
            </Typography>
            <List>
              <ListItem>
                <ListItemIcon>
                  <CalendarToday />
                </ListItemIcon>
                <ListItemText 
                  primary="Tanggal Lahir" 
                  secondary={new Date(profileData.birthDate).toLocaleDateString('id-ID')}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Person />
                </ListItemIcon>
                <ListItemText 
                  primary="Jenis Kelamin" 
                  secondary={profileData.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Info />
                </ListItemIcon>
                <ListItemText 
                  primary="Berat Badan" 
                  secondary={`${profileData.weight} kg`}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Info />
                </ListItemIcon>
                <ListItemText 
                  primary="Tinggi Badan" 
                  secondary={`${profileData.height} cm`}
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Kontak Darurat
            </Typography>
            <List>
              <ListItem>
                <ListItemIcon>
                  <Person />
                </ListItemIcon>
                <ListItemText 
                  primary="Nama Kontak" 
                  secondary={profileData.emergencyContact}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Phone />
                </ListItemIcon>
                <ListItemText 
                  primary="Nomor Telepon" 
                  secondary={profileData.emergencyPhone}
                />
              </ListItem>
            </List>

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6" gutterBottom>
              Riwayat Kesehatan
            </Typography>
            <List>
              <ListItem>
                <ListItemText 
                  primary="Riwayat Penyakit" 
                  secondary={profileData.medicalHistory}
                />
              </ListItem>
              <ListItem>
                <ListItemText 
                  primary="Alergi" 
                  secondary={profileData.allergies}
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Riwayat Donasi
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Tanggal</TableCell>
                    <TableCell>Lokasi</TableCell>
                    <TableCell>Golongan Darah</TableCell>
                    <TableCell>Jumlah</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>15 Jan 2024</TableCell>
                    <TableCell>PMI Jakarta Pusat</TableCell>
                    <TableCell>A+</TableCell>
                    <TableCell>1 kantong</TableCell>
                    <TableCell>
                      <Chip label="Selesai" size="small" color="success" />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>10 Des 2023</TableCell>
                    <TableCell>RSUD Tarakan</TableCell>
                    <TableCell>A+</TableCell>
                    <TableCell>1 kantong</TableCell>
                    <TableCell>
                      <Chip label="Selesai" size="small" color="success" />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Edit Profile Dialog */}
      <Dialog 
        open={editMode} 
        onClose={() => setEditMode(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Edit Profil
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nama Lengkap"
                name="fullName"
                value={profileData.fullName}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={profileData.email}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nomor Telepon"
                name="phone"
                value={profileData.phone}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Tanggal Lahir"
                name="birthDate"
                type="date"
                value={profileData.birthDate}
                onChange={handleInputChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Berat Badan (kg)"
                name="weight"
                type="number"
                value={profileData.weight}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Tinggi Badan (cm)"
                name="height"
                type="number"
                value={profileData.height}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Alamat"
                name="address"
                value={profileData.address}
                onChange={handleInputChange}
                multiline
                rows={2}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Kota"
                name="city"
                value={profileData.city}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Provinsi"
                name="province"
                value={profileData.province}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Kode Pos"
                name="postalCode"
                value={profileData.postalCode}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Kontak Darurat"
                name="emergencyContact"
                value={profileData.emergencyContact}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nomor Darurat"
                name="emergencyPhone"
                value={profileData.emergencyPhone}
                onChange={handleInputChange}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditMode(false)} startIcon={<Cancel />}>
            Batal
          </Button>
          <Button variant="contained" onClick={handleSave} startIcon={<Save />}>
            Simpan
          </Button>
        </DialogActions>
      </Dialog>

      {/* QR Code Dialog */}
      <Dialog open={showQR} onClose={() => setShowQR(false)} maxWidth="xs">
        <DialogTitle align="center">
          QR Code Donor
        </DialogTitle>
        <DialogContent>
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <QRCodeSVG
              value={`https://darahkita.id/donor/${user?.id}`}
              size={200}
              level="H"
              includeMargin
            />
            <Typography variant="body2" sx={{ mt: 2 }}>
              Scan untuk melihat profil donor
            </Typography>
            <Typography variant="caption" color="text.secondary">
              ID: PMI-2024-{user?.id || '0001'}
            </Typography>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<Download />}
              sx={{ mt: 2 }}
            >
              Download QR Code
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Achievements Dialog */}
      <Dialog open={showAchievements} onClose={() => setShowAchievements(false)} maxWidth="md">
        <DialogTitle>
          Prestasi & Penghargaan
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {achievements.map((achievement) => (
              <Grid item xs={12} md={6} key={achievement.id}>
                <Card 
                  variant="outlined"
                  sx={{ 
                    opacity: achievement.achieved ? 1 : 0.5,
                    bgcolor: achievement.achieved ? 'success.50' : 'grey.50'
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box sx={{ fontSize: '3rem' }}>{achievement.icon}</Box>
                      <Box>
                        <Typography variant="h6">{achievement.title}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {achievement.description}
                        </Typography>
                        {achievement.achieved ? (
                          <Typography variant="caption" color="success">
                            Dicapai: {new Date(achievement.date).toLocaleDateString('id-ID')}
                          </Typography>
                        ) : (
                          <Typography variant="caption" color="text.disabled">
                            Belum dicapai
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAchievements(false)}>Tutup</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Profile;