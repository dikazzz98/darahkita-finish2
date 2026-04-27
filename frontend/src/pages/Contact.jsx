import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Paper,
  Box,
  TextField,
  Button,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Snackbar,
  Alert,
  Divider,
  Chip
} from '@mui/material';
import {
  LocationOn,
  Phone,
  Email,
  AccessTime,
  Facebook,
  Twitter,
  Instagram,
  YouTube,
  Send,
  WhatsApp,
  Map as MapIcon,
  CopyAll,
  Check
} from '@mui/icons-material';
import MapComponent from '../components/MapComponent';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [copied, setCopied] = useState(false);

  const contactInfo = [
    {
      icon: <LocationOn />,
      title: 'Alamat',
      details: ['Jl. Gatot Subroto Kav.96', 'Jakarta Selatan 12780', 'Indonesia'],
      action: 'Buka di Maps',
      link: 'https://goo.gl/maps/...'
    },
    {
      icon: <Phone />,
      title: 'Telepon',
      details: ['+6221 7992325 (Pusat)', '+6221 7995188 (Fax)', '119 (Darurat)'],
      action: 'Hubungi',
      link: 'tel:+62217992325'
    },
    {
      icon: <Email />,
      title: 'Email',
      details: ['info@darahkita.id', 'pmi.pusat@palangmerah.or.id', 'donor@pmi.or.id'],
      action: 'Kirim Email',
      link: 'mailto:info@darahkita.id'
    },
    {
      icon: <AccessTime />,
      title: 'Jam Operasional',
      details: ['Senin - Jumat: 08.00 - 20.00', 'Sabtu - Minggu: 09.00 - 17.00', 'Hari Libur: 09.00 - 15.00'],
      action: 'Cek Jadwal',
      link: '/donor-info'
    }
  ];

  const branches = [
    {
      city: 'Jakarta Pusat',
      address: 'Jl. Kramat Raya No. 47, Jakarta Pusat',
      phone: '021-31904567',
      emergency: '021-31904568'
    },
    {
      city: 'Jakarta Selatan',
      address: 'Jl. Wijaya II No. 25, Kebayoran Baru',
      phone: '021-7234567',
      emergency: '021-7234568'
    },
    {
      city: 'Jakarta Timur',
      address: 'Jl. Matraman Raya No. 129, Jakarta Timur',
      phone: '021-8571234',
      emergency: '021-8571235'
    },
    {
      city: 'Jakarta Barat',
      address: 'Jl. Kembangan Raya No. 10, Jakarta Barat',
      phone: '021-58351234',
      emergency: '021-58351235'
    },
    {
      city: 'Jakarta Utara',
      address: 'Jl. Plumpang Semper No. 28, Jakarta Utara',
      phone: '021-43901234',
      emergency: '021-43901235'
    }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name) errors.name = 'Nama harus diisi';
    if (!formData.email) {
      errors.email = 'Email harus diisi';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email tidak valid';
    }
    if (!formData.message) errors.message = 'Pesan harus diisi';
    return errors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length === 0) {
      // Submit form
      console.log('Form submitted:', formData);
      setSnackbar({
        open: true,
        message: 'Pesan Anda telah terkirim. Kami akan segera merespon.',
        severity: 'success'
      });
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
    } else {
      setFormErrors(errors);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleWhatsApp = () => {
    const message = `Halo, saya ingin bertanya tentang donor darah.`;
    window.open(`https://wa.me/62217992325?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 6, textAlign: 'center' }}>
        <Typography variant="h2" gutterBottom sx={{ fontWeight: 700 }}>
          Hubungi <Box component="span" sx={{ color: 'primary.main' }}>Kami</Box>
        </Typography>
        <Typography variant="h5" color="text.secondary" paragraph>
          Kami siap membantu Anda 24/7 untuk informasi donor darah
        </Typography>
      </Box>

      {/* Quick Contact Cards */}
      <Grid container spacing={3} sx={{ mb: 6 }}>
        {contactInfo.map((info, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card 
              sx={{ 
                height: '100%',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4
                }
              }}
            >
              <CardContent sx={{ textAlign: 'center' }}>
                <Box sx={{ color: 'primary.main', fontSize: 40, mb: 2 }}>
                  {info.icon}
                </Box>
                <Typography variant="h6" gutterBottom>
                  {info.title}
                </Typography>
                {info.details.map((detail, idx) => (
                  <Typography key={idx} variant="body2" color="text.secondary">
                    {detail}
                  </Typography>
                ))}
                <Button 
                  size="small" 
                  sx={{ mt: 2 }}
                  component="a"
                  href={info.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {info.action}
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Map and Contact Form */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
              Lokasi <Box component="span" sx={{ color: 'primary.main' }}>Kantor Pusat</Box>
            </Typography>
            
            <Box sx={{ height: 300, mb: 3 }}>
              <MapComponent
                location={{ lat: -6.223611, lng: 106.845614 }}
                height="300px"
                showControls={false}
              />
            </Box>

            <List>
              <ListItem>
                <ListItemIcon>
                  <LocationOn color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary="Alamat Lengkap"
                  secondary="Jl. Gatot Subroto Kav.96, Jakarta Selatan 12780"
                />
                <IconButton size="small" onClick={() => handleCopy('Jl. Gatot Subroto Kav.96, Jakarta Selatan 12780')}>
                  {copied ? <Check color="success" /> : <CopyAll />}
                </IconButton>
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Phone color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary="Telepon"
                  secondary="+6221 7992325"
                />
                <IconButton size="small" onClick={() => handleCopy('+62217992325')}>
                  <CopyAll />
                </IconButton>
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Email color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary="Email"
                  secondary="info@darahkita.id"
                />
                <IconButton size="small" onClick={() => handleCopy('info@darahkita.id')}>
                  <CopyAll />
                </IconButton>
              </ListItem>
            </List>

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3 }}>
              <IconButton 
                color="primary" 
                component="a" 
                href="https://facebook.com/pmi"
                target="_blank"
                sx={{ bgcolor: '#1877f2', color: 'white', '&:hover': { bgcolor: '#0d6efd' } }}
              >
                <Facebook />
              </IconButton>
              <IconButton 
                color="primary" 
                component="a" 
                href="https://twitter.com/pmi"
                target="_blank"
                sx={{ bgcolor: '#1da1f2', color: 'white', '&:hover': { bgcolor: '#0d8bdb' } }}
              >
                <Twitter />
              </IconButton>
              <IconButton 
                color="primary" 
                component="a" 
                href="https://instagram.com/pmi"
                target="_blank"
                sx={{ bgcolor: '#e4405f', color: 'white', '&:hover': { bgcolor: '#d62e4d' } }}
              >
                <Instagram />
              </IconButton>
              <IconButton 
                color="primary" 
                component="a" 
                href="https://youtube.com/pmi"
                target="_blank"
                sx={{ bgcolor: '#ff0000', color: 'white', '&:hover': { bgcolor: '#cc0000' } }}
              >
                <YouTube />
              </IconButton>
              <IconButton 
                color="primary" 
                onClick={handleWhatsApp}
                sx={{ bgcolor: '#25d366', color: 'white', '&:hover': { bgcolor: '#128C7E' } }}
              >
                <WhatsApp />
              </IconButton>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 4 }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
              Kirim <Box component="span" sx={{ color: 'primary.main' }}>Pesan</Box>
            </Typography>

            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Nama Lengkap"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    error={!!formErrors.name}
                    helperText={formErrors.name}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    error={!!formErrors.email}
                    helperText={formErrors.email}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Nomor Telepon"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Subjek"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Pesan"
                    name="message"
                    multiline
                    rows={4}
                    value={formData.message}
                    onChange={handleInputChange}
                    error={!!formErrors.message}
                    helperText={formErrors.message}
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    endIcon={<Send />}
                    sx={{ py: 1.5 }}
                  >
                    Kirim Pesan
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Paper>
        </Grid>
      </Grid>

      {/* PMI Branches */}
      <Paper elevation={3} sx={{ p: 4, mb: 6 }}>
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
          Unit Donor Darah PMI <Box component="span" sx={{ color: 'primary.main' }}>Jakarta</Box>
        </Typography>

        <Grid container spacing={3}>
          {branches.map((branch, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {branch.city}
                    </Typography>
                    <Chip label="UDD PMI" size="small" color="primary" />
                  </Box>
                  <List dense>
                    <ListItem>
                      <ListItemIcon>
                        <LocationOn fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={branch.address} />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <Phone fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={branch.phone} />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <AccessTime fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Darurat 24 Jam" secondary={branch.emergency} />
                    </ListItem>
                  </List>
                  <Button 
                    fullWidth 
                    variant="outlined" 
                    size="small"
                    startIcon={<MapIcon />}
                    sx={{ mt: 1 }}
                  >
                    Petunjuk Arah
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* FAQ Link */}
      <Paper 
        elevation={3} 
        sx={{ 
          p: 4, 
          bgcolor: 'primary.main', 
          color: 'white',
          textAlign: 'center'
        }}
      >
        <Typography variant="h5" gutterBottom>
          Masih Punya Pertanyaan?
        </Typography>
        <Typography variant="body1" paragraph>
          Kunjungi halaman FAQ kami untuk informasi lebih lanjut
        </Typography>
        <Button
          variant="contained"
          component={Link}
          to="/faq"
          sx={{
            bgcolor: 'white',
            color: 'primary.main',
            '&:hover': { bgcolor: 'grey.100' }
          }}
        >
          Lihat FAQ
        </Button>
      </Paper>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Contact;