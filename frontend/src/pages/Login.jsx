import React, { useState } from 'react';
import {
  Container, Paper, Typography, TextField, Button, Box,
  Divider, Alert, InputAdornment, IconButton, Checkbox,
  FormControlLabel, Link as MuiLink, Grid, CircularProgress
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, Bloodtype } from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '', rememberMe: false });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData({ ...formData, [name]: name === 'rememberMe' ? checked : value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = 'Email harus diisi';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email tidak valid';
    if (!formData.password) newErrors.password = 'Password harus diisi';
    else if (formData.password.length < 6) newErrors.password = 'Password minimal 6 karakter';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    setLoading(true);
    setLoginError('');
    try {
      const result = await login(formData.email, formData.password, formData.rememberMe);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setLoginError(result.error || 'Email atau password salah');
      }
    } catch (error) {
      setLoginError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper elevation={3} sx={{ p: { xs: 3, md: 5 }, borderRadius: 2, position: 'relative', overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, borderRadius: '50%', bgcolor: 'error.light', opacity: 0.1, zIndex: 0 }} />

        <Box sx={{ position: 'relative', zIndex: 1 }}>
          {/* Logo */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Bloodtype sx={{ fontSize: 60, color: 'error.main', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              Selamat Datang <Box component="span" sx={{ color: 'error.main' }}>Kembali</Box>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Silakan login untuk melanjutkan
            </Typography>
          </Box>

          {loginError && <Alert severity="error" sx={{ mb: 3 }}>{loginError}</Alert>}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth label="Email" name="email" type="email"
              value={formData.email} onChange={handleChange}
              error={!!errors.email} helperText={errors.email} margin="normal"
              InputProps={{ startAdornment: <InputAdornment position="start"><Email color="action" /></InputAdornment> }}
            />
            <TextField
              fullWidth label="Password" name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password} onChange={handleChange}
              error={!!errors.password} helperText={errors.password} margin="normal"
              InputProps={{
                startAdornment: <InputAdornment position="start"><Lock color="action" /></InputAdornment>,
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1, mb: 3 }}>
              <FormControlLabel
                control={<Checkbox name="rememberMe" checked={formData.rememberMe} onChange={handleChange} color="error" />}
                label="Ingat saya"
              />
              <MuiLink component={Link} to="/forgot-password" variant="body2" sx={{ textDecoration: 'none', color: 'error.main' }}>
                Lupa password?
              </MuiLink>
            </Box>

            <Button type="submit" fullWidth variant="contained" color="error" size="large" disabled={loading} sx={{ py: 1.5, mb: 2 }}>
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Login'}
            </Button>
          </form>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Belum punya akun?{' '}
              <MuiLink component={Link} to="/register" sx={{ fontWeight: 600, textDecoration: 'none', color: 'error.main' }}>
                Daftar Sekarang
              </MuiLink>
            </Typography>
          </Box>
        </Box>
      </Paper>

      <Grid container spacing={2} sx={{ mt: 4 }}>
        {[
          { value: '500K+', label: 'Pendonor', color: 'error.main' },
          { value: '150+', label: 'Rumah Sakit', color: 'success.main' },
          { value: '34', label: 'Provinsi', color: 'info.main' }
        ].map((item) => (
          <Grid item xs={4} key={item.label}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" sx={{ color: item.color }}>{item.value}</Typography>
              <Typography variant="caption" color="text.secondary">{item.label}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default Login;