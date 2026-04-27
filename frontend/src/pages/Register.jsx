import React, { useState } from 'react';
import {
  Container, Paper, Typography, TextField, Button, Box,
  Stepper, Step, StepLabel, Grid, FormControl, InputLabel,
  Select, MenuItem, FormHelperText, InputAdornment, IconButton,
  Checkbox, FormControlLabel, Alert, Divider, Avatar, CircularProgress
} from '@mui/material';
import {
  Person, Email, Phone, Lock, Visibility, VisibilityOff,
  Bloodtype, LocationOn, CheckCircle, ArrowForward, ArrowBack
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const steps = ['Data Diri', 'Data Donor', 'Verifikasi'];

const BLOOD_TYPES = ['A', 'B', 'AB', 'O'];
const PROVINCES = [
  'Aceh','Sumatera Utara','Sumatera Barat','Riau','Jambi','Sumatera Selatan',
  'Bengkulu','Lampung','Kepulauan Bangka Belitung','Kepulauan Riau',
  'DKI Jakarta','Jawa Barat','Jawa Tengah','DI Yogyakarta','Jawa Timur',
  'Banten','Bali','Nusa Tenggara Barat','Nusa Tenggara Timur',
  'Kalimantan Barat','Kalimantan Tengah','Kalimantan Selatan','Kalimantan Timur',
  'Kalimantan Utara','Sulawesi Utara','Sulawesi Tengah','Sulawesi Selatan',
  'Sulawesi Tenggara','Gorontalo','Sulawesi Barat','Maluku','Maluku Utara',
  'Papua Barat','Papua'
];

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [formData, setFormData] = useState({
    // Step 1
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    // Step 2
    role: 'pendonor',
    blood_type: '',
    rhesus: '+',
    birth_date: '',
    gender: '',
    weight: '',
    address: '',
    city: '',
    province: '',
    // Step 3
    agreeTerms: false,
    agreeData: false
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData({ ...formData, [name]: name.startsWith('agree') ? checked : value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.full_name) newErrors.full_name = 'Nama lengkap harus diisi';
    if (!formData.email) newErrors.email = 'Email harus diisi';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email tidak valid';
    if (!formData.phone) newErrors.phone = 'Nomor telepon harus diisi';
    else if (!/^[0-9]{10,13}$/.test(formData.phone)) newErrors.phone = 'Nomor telepon tidak valid (10-13 angka)';
    if (!formData.password) newErrors.password = 'Password harus diisi';
    else if (formData.password.length < 6) newErrors.password = 'Password minimal 6 karakter';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Password tidak cocok';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (!formData.blood_type) newErrors.blood_type = 'Golongan darah harus dipilih';
    if (!formData.birth_date) newErrors.birth_date = 'Tanggal lahir harus diisi';
    if (!formData.gender) newErrors.gender = 'Jenis kelamin harus dipilih';
    if (!formData.weight) newErrors.weight = 'Berat badan harus diisi';
    else if (Number(formData.weight) < 45) newErrors.weight = 'Berat badan minimal 45 kg untuk donor';
    if (!formData.city) newErrors.city = 'Kota harus diisi';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = () => {
    const newErrors = {};
    if (!formData.agreeTerms) newErrors.agreeTerms = 'Anda harus menyetujui syarat dan ketentuan';
    if (!formData.agreeData) newErrors.agreeData = 'Anda harus menyetujui pengolahan data';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    const validators = [validateStep1, validateStep2, validateStep3];
    const isValid = validators[activeStep]();
    if (isValid) {
      if (activeStep === steps.length - 1) {
        handleSubmit();
      } else {
        setActiveStep((prev) => prev + 1);
      }
    }
  };

  const getRedirectByRole = (role) => {
    const roleRoutes = {
      admin: '/dashboard',
      pmi: '/dashboard',
      pendonor: '/dashboard',
      pasien: '/dashboard',
      sukarelawan: '/dashboard',
      dokter: '/dashboard',
    };
    return roleRoutes[role] || '/dashboard';
  };

  const handleSubmit = async () => {
    setLoading(true);
    setRegisterError('');

    const payload = {
      full_name: formData.full_name,
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      role: formData.role,
      blood_type: formData.blood_type,
      rhesus: formData.rhesus,
      birth_date: formData.birth_date,
      gender: formData.gender,
      weight: formData.weight ? Number(formData.weight) : null,
      address: formData.address,
      city: formData.city,
      province: formData.province,
    };

    try {
      const result = await register(payload);
      if (result.success) {
        const redirectPath = getRedirectByRole(result.user?.role || formData.role);
        setSuccessMessage(`Pendaftaran berhasil! Selamat datang, ${result.user?.full_name || formData.full_name}!`);
        setTimeout(() => navigate(redirectPath), 1500);
      } else {
        setRegisterError(result.error || 'Pendaftaran gagal. Silakan coba lagi.');
        if (result.error && result.error.toLowerCase().includes('email')) {
          setActiveStep(0);
        }
      }
    } catch (error) {
      setRegisterError('Terjadi kesalahan. Pastikan backend berjalan dan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth label="Nama Lengkap" name="full_name"
                value={formData.full_name} onChange={handleChange}
                error={!!errors.full_name} helperText={errors.full_name}
                InputProps={{ startAdornment: <InputAdornment position="start"><Person /></InputAdornment> }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth label="Email" name="email" type="email"
                value={formData.email} onChange={handleChange}
                error={!!errors.email} helperText={errors.email}
                InputProps={{ startAdornment: <InputAdornment position="start"><Email /></InputAdornment> }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth label="Nomor Telepon" name="phone"
                value={formData.phone} onChange={handleChange}
                error={!!errors.phone} helperText={errors.phone}
                placeholder="Contoh: 08123456789"
                InputProps={{ startAdornment: <InputAdornment position="start"><Phone /></InputAdornment> }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth label="Password" name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password} onChange={handleChange}
                error={!!errors.password} helperText={errors.password}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Lock /></InputAdornment>,
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth label="Konfirmasi Password" name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirmPassword} onChange={handleChange}
                error={!!errors.confirmPassword} helperText={errors.confirmPassword}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Lock /></InputAdornment>,
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Daftar Sebagai</InputLabel>
                <Select name="role" value={formData.role} onChange={handleChange} label="Daftar Sebagai">
                  <MenuItem value="pendonor">Pendonor</MenuItem>
                  <MenuItem value="sukarelawan">Sukarelawan</MenuItem>
                  <MenuItem value="pasien">Pasien</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!errors.blood_type}>
                <InputLabel>Golongan Darah</InputLabel>
                <Select name="blood_type" value={formData.blood_type} onChange={handleChange} label="Golongan Darah">
                  {BLOOD_TYPES.map(bt => <MenuItem key={bt} value={bt}>{bt}</MenuItem>)}
                </Select>
                {errors.blood_type && <FormHelperText>{errors.blood_type}</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Rhesus</InputLabel>
                <Select name="rhesus" value={formData.rhesus} onChange={handleChange} label="Rhesus">
                  <MenuItem value="+">Positif (+)</MenuItem>
                  <MenuItem value="-">Negatif (-)</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!errors.gender}>
                <InputLabel>Jenis Kelamin</InputLabel>
                <Select name="gender" value={formData.gender} onChange={handleChange} label="Jenis Kelamin">
                  <MenuItem value="L">Laki-laki</MenuItem>
                  <MenuItem value="P">Perempuan</MenuItem>
                </Select>
                {errors.gender && <FormHelperText>{errors.gender}</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth type="date" label="Tanggal Lahir" name="birth_date"
                value={formData.birth_date} onChange={handleChange}
                error={!!errors.birth_date} helperText={errors.birth_date}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth type="number" label="Berat Badan (kg)" name="weight"
                value={formData.weight} onChange={handleChange}
                error={!!errors.weight} helperText={errors.weight}
                InputProps={{ inputProps: { min: 30, max: 200 } }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth label="Alamat" name="address"
                value={formData.address} onChange={handleChange}
                multiline rows={2}
                InputProps={{ startAdornment: <InputAdornment position="start"><LocationOn /></InputAdornment> }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth label="Kota" name="city"
                value={formData.city} onChange={handleChange}
                error={!!errors.city} helperText={errors.city}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Provinsi</InputLabel>
                <Select name="province" value={formData.province} onChange={handleChange} label="Provinsi">
                  {PROVINCES.map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Box>
            <Alert severity="info" sx={{ mb: 3 }}>
              Pastikan data yang Anda masukkan sudah benar sebelum mendaftar.
            </Alert>

            <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom fontWeight={600}>Ringkasan Data:</Typography>
              <Grid container spacing={1}>
                {[
                  { label: 'Nama', value: formData.full_name },
                  { label: 'Email', value: formData.email },
                  { label: 'Telepon', value: formData.phone },
                  { label: 'Peran', value: formData.role },
                  { label: 'Golongan Darah', value: formData.blood_type ? `${formData.blood_type} (${formData.rhesus})` : '-' },
                  { label: 'Kota', value: formData.city || '-' },
                ].map(({ label, value }) => (
                  <React.Fragment key={label}>
                    <Grid item xs={5}>
                      <Typography variant="caption" color="text.secondary">{label}</Typography>
                    </Grid>
                    <Grid item xs={7}>
                      <Typography variant="body2" fontWeight={500}>{value}</Typography>
                    </Grid>
                  </React.Fragment>
                ))}
              </Grid>
            </Paper>

            <FormControlLabel
              control={<Checkbox name="agreeTerms" checked={formData.agreeTerms} onChange={handleChange} color="error" />}
              label={
                <Typography variant="body2">
                  Saya menyetujui{' '}
                  <Link to="/terms" style={{ color: '#d32f2f' }}>Syarat dan Ketentuan</Link> yang berlaku
                </Typography>
              }
            />
            {errors.agreeTerms && <FormHelperText error>{errors.agreeTerms}</FormHelperText>}

            <FormControlLabel
              sx={{ mt: 1 }}
              control={<Checkbox name="agreeData" checked={formData.agreeData} onChange={handleChange} color="error" />}
              label={
                <Typography variant="body2">
                  Saya menyetujui pengolahan data pribadi sesuai{' '}
                  <Link to="/privacy" style={{ color: '#d32f2f' }}>Kebijakan Privasi</Link>
                </Typography>
              }
            />
            {errors.agreeData && <FormHelperText error>{errors.agreeData}</FormHelperText>}
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Paper elevation={3} sx={{ p: { xs: 2, md: 4 }, borderRadius: 2 }}>
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Avatar sx={{ bgcolor: 'error.main', width: 60, height: 60, mx: 'auto', mb: 2 }}>
            <Bloodtype sx={{ fontSize: 30 }} />
          </Avatar>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Daftar <Box component="span" sx={{ color: 'error.main' }}>Akun Baru</Box>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Bergabunglah dengan jutaan pahlawan donor darah
          </Typography>
        </Box>

        {registerError && <Alert severity="error" sx={{ mb: 3 }}>{registerError}</Alert>}
        {successMessage && <Alert severity="success" sx={{ mb: 3 }}>{successMessage}</Alert>}

        {/* Stepper */}
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {/* Form Content */}
        {getStepContent(activeStep)}

        {/* Navigation Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button onClick={() => setActiveStep((prev) => prev - 1)} disabled={activeStep === 0} startIcon={<ArrowBack />}>
            Kembali
          </Button>
          <Button
            variant="contained" color="error" onClick={handleNext} disabled={loading}
            endIcon={activeStep === steps.length - 1 ? <CheckCircle /> : <ArrowForward />}
          >
            {loading
              ? <CircularProgress size={22} color="inherit" />
              : activeStep === steps.length - 1 ? 'Daftar' : 'Lanjut'}
          </Button>
        </Box>

        <Divider sx={{ my: 4 }} />

        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Sudah punya akun?
          </Typography>
          <Button component={Link} to="/login" variant="outlined" color="error" fullWidth>
            Login di Sini
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default Register;