import React, { useState, useEffect } from 'react';
import {
  Bloodtype,
  Person,
  ErrorOutline as Emergency,
  CheckCircle,
  Warning,
  LocalHospital,
  Phone,
  AccessTime,
} from '@mui/icons-material';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  InputLabel,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Slide,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
  Checkbox
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MapComponent from '../components/MapComponent';
import DonorProfileCard from '../components/DonorProfileCard';
import EmergencyAlert from '../components/EmergencyAlert';

const steps = ['Informasi Pasien', 'Detail Kebutuhan', 'Cari Donor', 'Konfirmasi'];

const BloodRequest = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [nearbyHospitals, setNearbyHospitals] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [potentialDonors, setPotentialDonors] = useState([]);
  const [showEmergency, setShowEmergency] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(false);
  
  const [formData, setFormData] = useState({
    patientName: '',
    patientAge: '',
    patientGender: '',
    bloodType: '',
    quantity: 1,
    urgency: 'medium',
    hospitalId: '',
    relationship: '',
    doctorName: '',
    doctorPhone: '',
    notes: '',
    consent: false
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
    getUserLocation();
  }, [user, navigate]);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          // Default to Jakarta
          setLocation({ lat: -6.2088, lng: 106.8456 });
        }
      );
    }
  };

  const handleNext = () => {
    if (activeStep === 0) {
      if (validateStep1()) {
        setActiveStep((prev) => prev + 1);
      }
    } else if (activeStep === 1) {
      if (validateStep2()) {
        searchHospitals();
        setActiveStep((prev) => prev + 1);
      }
    } else if (activeStep === 2) {
      if (selectedHospital) {
        searchDonors();
        setActiveStep((prev) => prev + 1);
      } else {
        setErrors({ hospital: 'Pilih rumah sakit terlebih dahulu' });
      }
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.patientName) newErrors.patientName = 'Nama pasien harus diisi';
    if (!formData.patientAge) newErrors.patientAge = 'Usia pasien harus diisi';
    if (!formData.patientGender) newErrors.patientGender = 'Jenis kelamin harus dipilih';
    if (!formData.relationship) newErrors.relationship = 'Hubungan dengan pasien harus diisi';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (!formData.bloodType) newErrors.bloodType = 'Golongan darah harus dipilih';
    if (!formData.quantity) newErrors.quantity = 'Jumlah kantong harus diisi';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const searchHospitals = async () => {
    setLoading(true);
    // Mock data for nearby hospitals
    const mockHospitals = [
      {
        id: 1,
        name: 'RSUP Dr. Cipto Mangunkusumo',
        address: 'Jl. Pangeran Diponegoro No.71, Jakarta Pusat',
        distance: 2.3,
        bloodStock: { 'A+': 45, 'B+': 30, 'O+': 60, 'AB+': 15 },
        phone: '021-1500135',
        emergency: '021-31904567',
        latitude: -6.2088,
        longitude: 106.8456
      },
      {
        id: 2,
        name: 'RSUD Tarakan',
        address: 'Jl. Kyai Caringin No.7, Jakarta Pusat',
        distance: 3.8,
        bloodStock: { 'A+': 25, 'B+': 40, 'O+': 35, 'AB+': 10 },
        phone: '021-31904567',
        emergency: '021-31904568',
        latitude: -6.1857,
        longitude: 106.8325
      },
      {
        id: 3,
        name: 'PMI Jakarta Pusat',
        address: 'Jl. Kramat Raya No.47, Jakarta Pusat',
        distance: 1.5,
        bloodStock: { 'A+': 120, 'B+': 95, 'O+': 150, 'AB+': 45 },
        phone: '021-31904567',
        emergency: '021-31904568',
        latitude: -6.1925,
        longitude: 106.8452
      },
      {
        id: 4,
        name: 'RS Siloam',
        address: 'Jl. Garnisun No.8, Jakarta Pusat',
        distance: 4.2,
        bloodStock: { 'A+': 30, 'B+': 25, 'O+': 40, 'AB+': 12 },
        phone: '021-29962888',
        emergency: '021-29962889',
        latitude: -6.2251,
        longitude: 106.8167
      }
    ];
    
    setTimeout(() => {
      setNearbyHospitals(mockHospitals);
      setLoading(false);
    }, 1500);
  };

  const searchDonors = async () => {
    setLoading(true);
    // Mock data for potential donors
    const mockDonors = [
      {
        id: 1,
        full_name: 'Budi Santoso',
        blood_type: 'A+',
        rhesus: 'positif',
        city: 'Jakarta Pusat',
        distance: 1.2,
        last_donation_date: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000),
        total_donations: 12,
        is_verified: true
      },
      {
        id: 2,
        full_name: 'Siti Nurhaliza',
        blood_type: 'A+',
        rhesus: 'positif',
        city: 'Jakarta Selatan',
        distance: 3.5,
        last_donation_date: new Date(Date.now() - 95 * 24 * 60 * 60 * 1000),
        total_donations: 8,
        is_verified: true
      },
      {
        id: 3,
        full_name: 'Ahmad Fauzi',
        blood_type: 'A+',
        rhesus: 'positif',
        city: 'Jakarta Timur',
        distance: 5.1,
        last_donation_date: new Date(Date.now() - 110 * 24 * 60 * 60 * 1000),
        total_donations: 5,
        is_verified: true
      },
      {
        id: 4,
        full_name: 'Dewi Sartika',
        blood_type: 'A+',
        rhesus: 'positif',
        city: 'Jakarta Barat',
        distance: 6.8,
        last_donation_date: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
        total_donations: 3,
        is_verified: false
      }
    ];
    
    setTimeout(() => {
      setPotentialDonors(mockDonors);
      setLoading(false);
    }, 1500);
  };

  const handleSubmit = () => {
    setConfirmDialog(true);
  };

  const confirmSubmit = () => {
    setConfirmDialog(false);
    // Submit request to backend
    console.log('Submitting request:', {
      ...formData,
      hospital: selectedHospital,
      location
    });
    
    // Show success message
    setActiveStep(4);
  };

  const handleEmergencyRequest = () => {
    setShowEmergency(true);
    setFormData({ ...formData, urgency: 'emergency' });
  };

  const getUrgencyText = () => {
    switch (formData.urgency) {
      case 'emergency': return 'Darurat';
      case 'high': return 'Tinggi';
      case 'medium': return 'Sedang';
      default: return 'Rendah';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Emergency Button */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          variant="contained"
          color="error"
          startIcon={<Emergency />}
          onClick={handleEmergencyRequest}
          sx={{
            animation: 'pulse 1.5s infinite',
            '@keyframes pulse': {
              '0%': { opacity: 1 },
              '50%': { opacity: 0.8 },
              '100%': { opacity: 1 }
            }
          }}
        >
          Permintaan Darurat
        </Button>
      </Box>

      {/* Emergency Alert */}
      {showEmergency && (
        <EmergencyAlert
          emergency={{
            blood_type: formData.bloodType || 'A+',
            quantity: formData.quantity,
            location: location ? `${location.lat}, ${location.lng}` : 'Jakarta',
            patient_name: formData.patientName || 'Pasien'
          }}
          onClose={() => setShowEmergency(false)}
          onRespond={() => console.log('Emergency response')}
        />
      )}

      {/* Main Form */}
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
          Permintaan <Box component="span" sx={{ color: 'primary.main' }}>Darah</Box>
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Isi formulir di bawah ini untuk mencari donor darah dan rumah sakit terdekat
        </Typography>

        <Stepper activeStep={activeStep} sx={{ my: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {activeStep === 0 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nama Pasien"
                value={formData.patientName}
                onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                error={!!errors.patientName}
                helperText={errors.patientName}
                required
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                type="number"
                label="Usia"
                value={formData.patientAge}
                onChange={(e) => setFormData({ ...formData, patientAge: e.target.value })}
                error={!!errors.patientAge}
                helperText={errors.patientAge}
                required
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth error={!!errors.patientGender}>
                <InputLabel>Jenis Kelamin</InputLabel>
                <Select
                  value={formData.patientGender}
                  label="Jenis Kelamin"
                  onChange={(e) => setFormData({ ...formData, patientGender: e.target.value })}
                  required
                >
                  <MenuItem value="L">Laki-laki</MenuItem>
                  <MenuItem value="P">Perempuan</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Informasi Kontak
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Hubungan dengan Pasien"
                value={formData.relationship}
                onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
                error={!!errors.relationship}
                helperText={errors.relationship}
                required
                placeholder="Keluarga, Teman, dll"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nama Dokter"
                value={formData.doctorName}
                onChange={(e) => setFormData({ ...formData, doctorName: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nomor Telepon Dokter"
                value={formData.doctorPhone}
                onChange={(e) => setFormData({ ...formData, doctorPhone: e.target.value })}
              />
            </Grid>
          </Grid>
        )}

        {activeStep === 1 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!errors.bloodType}>
                <InputLabel>Golongan Darah</InputLabel>
                <Select
                  value={formData.bloodType}
                  label="Golongan Darah"
                  onChange={(e) => setFormData({ ...formData, bloodType: e.target.value })}
                  required
                >
                  <MenuItem value="A+">A+</MenuItem>
                  <MenuItem value="A-">A-</MenuItem>
                  <MenuItem value="B+">B+</MenuItem>
                  <MenuItem value="B-">B-</MenuItem>
                  <MenuItem value="O+">O+</MenuItem>
                  <MenuItem value="O-">O-</MenuItem>
                  <MenuItem value="AB+">AB+</MenuItem>
                  <MenuItem value="AB-">AB-</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Jumlah Kantong"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                error={!!errors.quantity}
                helperText={errors.quantity}
                InputProps={{ inputProps: { min: 1, max: 10 } }}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl component="fieldset">
                <FormLabel component="legend">Tingkat Urgensi</FormLabel>
                <RadioGroup
                  row
                  value={formData.urgency}
                  onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                >
                  <FormControlLabel value="low" control={<Radio />} label="Rendah" />
                  <FormControlLabel value="medium" control={<Radio />} label="Sedang" />
                  <FormControlLabel value="high" control={<Radio />} label="Tinggi" />
                  <FormControlLabel value="emergency" control={<Radio />} label="Darurat" />
                </RadioGroup>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Catatan Tambahan"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Informasi tambahan yang perlu diketahui (riwayat transfusi, penyakit penyerta, dll)"
              />
            </Grid>

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.consent}
                    onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                  />
                }
                label="Saya menyetujui bahwa data yang saya berikan adalah benar dan saya bertanggung jawab atas permintaan ini"
              />
            </Grid>
          </Grid>
        )}

        {activeStep === 2 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Pilih Rumah Sakit Tujuan
            </Typography>
            
            {loading && <LinearProgress sx={{ mb: 2 }} />}

            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} md={6}>
                <MapComponent
                  location={location}
                  hospitals={nearbyHospitals}
                  selectedHospital={selectedHospital}
                  onHospitalSelect={setSelectedHospital}
                  height={400}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <List sx={{ maxHeight: 400, overflow: 'auto' }}>
                  {nearbyHospitals.map((hospital) => (
                    <ListItem 
                      key={hospital.id}
                      button
                      selected={selectedHospital?.id === hospital.id}
                      onClick={() => setSelectedHospital(hospital)}
                      sx={{
                        mb: 1,
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: selectedHospital?.id === hospital.id ? 'primary.main' : 'divider'
                      }}
                    >
                      <ListItemIcon>
                        <LocalHospital color={selectedHospital?.id === hospital.id ? 'primary' : 'action'} />
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="subtitle2">{hospital.name}</Typography>
                            <Chip 
                              label={`${hospital.distance} km`} 
                              size="small"
                              color="primary"
                              variant="outlined"
                            />
                          </Box>
                        }
                        secondary={
                          <>
                            <Typography variant="caption" display="block">
                              {hospital.address}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                              <Chip
                                icon={<Bloodtype />}
                                label={`Stok ${hospital.bloodStock[formData.bloodType] || 0}`}
                                size="small"
                                color={hospital.bloodStock[formData.bloodType] > 0 ? 'success' : 'error'}
                              />
                              <Chip
                                icon={<Phone />}
                                label={hospital.phone}
                                size="small"
                              />
                            </Box>
                          </>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </Grid>
            </Grid>

            {errors.hospital && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {errors.hospital}
              </Alert>
            )}
          </Box>
        )}

        {activeStep === 3 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Pendonor Potensial di Sekitar Anda
            </Typography>
            
            {loading && <LinearProgress sx={{ mb: 2 }} />}

            <Grid container spacing={2}>
              {potentialDonors.map((donor) => (
                <Grid item xs={12} md={6} key={donor.id}>
                  <DonorProfileCard
                    donor={donor}
                    variant="horizontal"
                    onContact={(d) => console.log('Contact donor:', d)}
                  />
                </Grid>
              ))}
            </Grid>

            <Alert severity="info" sx={{ mt: 3 }}>
              <AlertTitle>Informasi</AlertTitle>
              Kami akan mengirimkan notifikasi kepada pendonor yang cocok. Anda akan mendapatkan update melalui SMS dan email.
            </Alert>
          </Box>
        )}

        {activeStep === 4 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Permintaan Berhasil Dikirim!
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              Permintaan darah Anda telah kami terima. Kami akan segera menghubungkan Anda dengan pendonor terdekat.
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/dashboard')}
              sx={{ mt: 2 }}
            >
              Lihat Status Permintaan
            </Button>
          </Box>
        )}

        {/* Navigation Buttons */}
        {activeStep < 4 && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              onClick={handleBack}
              disabled={activeStep === 0}
            >
              Kembali
            </Button>
            <Button
              variant="contained"
              onClick={activeStep === 3 ? handleSubmit : handleNext}
              disabled={loading}
            >
              {activeStep === 3 ? 'Kirim Permintaan' : 'Lanjut'}
            </Button>
          </Box>
        )}
      </Paper>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialog}
        onClose={() => setConfirmDialog(false)}
        TransitionComponent={Slide}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Warning color="warning" />
            Konfirmasi Permintaan
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography paragraph>
            Pastikan data yang Anda masukkan sudah benar:
          </Typography>
          
          <List dense>
            <ListItem>
              <ListItemIcon><Person /></ListItemIcon>
              <ListItemText 
                primary="Nama Pasien" 
                secondary={formData.patientName}
              />
            </ListItem>
            <ListItem>
              <ListItemIcon><Bloodtype /></ListItemIcon>
              <ListItemText 
                primary="Golongan Darah" 
                secondary={`${formData.bloodType} - ${formData.quantity} kantong`}
              />
            </ListItem>
            <ListItem>
              <ListItemIcon><LocalHospital /></ListItemIcon>
              <ListItemText 
                primary="Rumah Sakit" 
                secondary={selectedHospital?.name}
              />
            </ListItem>
            <ListItem>
              <ListItemIcon><AccessTime /></ListItemIcon>
              <ListItemText 
                primary="Tingkat Urgensi" 
                secondary={getUrgencyText()}
              />
            </ListItem>
          </List>

          <Alert severity="warning">
            Permintaan ini akan mengirimkan notifikasi kepada pendonor di sekitar lokasi Anda.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialog(false)}>Batal</Button>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={confirmSubmit}
          >
            Ya, Kirim Permintaan
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default BloodRequest;