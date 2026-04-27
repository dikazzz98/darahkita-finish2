import React from 'react';
import {
  Box,
  Container,
  Grid,
  Typography,
  Link,
  IconButton,
  TextField,
  Button,
  Divider,
  Stack
} from '@mui/material';
import {
  Facebook as FacebookIcon,
  Twitter as TwitterIcon,
  Instagram as InstagramIcon,
  YouTube as YouTubeIcon,
  LocationOn as LocationIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Bloodtype as BloodtypeIcon
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: '#1a1a1a',
        color: 'white',
        pt: 6,
        pb: 3,
        mt: 'auto'
      }}
    >
      <Container maxWidth="xl">
        <Grid container spacing={4}>
          {/* About Section */}
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <BloodtypeIcon sx={{ color: 'primary.main', mr: 1, fontSize: 32 }} />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                DARAHKITA
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: 'grey.400', mb: 2, lineHeight: 1.8 }}>
              Platform donor darah terintegrasi yang menghubungkan pendonor, pasien, 
              dan PMI di seluruh Indonesia. Bersama kita selamatkan jutaan nyawa.
            </Typography>
            <Stack direction="row" spacing={1}>
              <IconButton 
                sx={{ 
                  color: 'white', 
                  bgcolor: 'rgba(255,255,255,0.1)',
                  '&:hover': { bgcolor: 'primary.main' }
                }}
              >
                <FacebookIcon />
              </IconButton>
              <IconButton 
                sx={{ 
                  color: 'white', 
                  bgcolor: 'rgba(255,255,255,0.1)',
                  '&:hover': { bgcolor: 'primary.main' }
                }}
              >
                <TwitterIcon />
              </IconButton>
              <IconButton 
                sx={{ 
                  color: 'white', 
                  bgcolor: 'rgba(255,255,255,0.1)',
                  '&:hover': { bgcolor: 'primary.main' }
                }}
              >
                <InstagramIcon />
              </IconButton>
              <IconButton 
                sx={{ 
                  color: 'white', 
                  bgcolor: 'rgba(255,255,255,0.1)',
                  '&:hover': { bgcolor: 'primary.main' }
                }}
              >
                <YouTubeIcon />
              </IconButton>
            </Stack>
          </Grid>

          {/* Quick Links */}
          <Grid item xs={6} md={2}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              Tautan Cepat
            </Typography>
            <Stack spacing={1}>
              <Link 
                component={RouterLink} 
                to="/" 
                color="grey.400" 
                underline="hover"
                sx={{ '&:hover': { color: 'primary.main' } }}
              >
                Beranda
              </Link>
              <Link 
                component={RouterLink} 
                to="/about" 
                color="grey.400" 
                underline="hover"
                sx={{ '&:hover': { color: 'primary.main' } }}
              >
                Tentang Kami
              </Link>
              <Link 
                component={RouterLink} 
                to="/stock" 
                color="grey.400" 
                underline="hover"
                sx={{ '&:hover': { color: 'primary.main' } }}
              >
                Stok Darah
              </Link>
              <Link 
                component={RouterLink} 
                to="/news" 
                color="grey.400" 
                underline="hover"
                sx={{ '&:hover': { color: 'primary.main' } }}
              >
                Berita PMI
              </Link>
            </Stack>
          </Grid>

          {/* Information */}
          <Grid item xs={6} md={2}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              Informasi
            </Typography>
            <Stack spacing={1}>
              <Link 
                component={RouterLink} 
                to="/donor-info" 
                color="grey.400" 
                underline="hover"
                sx={{ '&:hover': { color: 'primary.main' } }}
              >
                Info Donor
              </Link>
              <Link 
                component={RouterLink} 
                to="/contact" 
                color="grey.400" 
                underline="hover"
                sx={{ '&:hover': { color: 'primary.main' } }}
              >
                Kontak PMI
              </Link>
              <Link 
                component={RouterLink} 
                to="/faq" 
                color="grey.400" 
                underline="hover"
                sx={{ '&:hover': { color: 'primary.main' } }}
              >
                FAQ
              </Link>
              <Link 
                component={RouterLink} 
                to="/privacy" 
                color="grey.400" 
                underline="hover"
                sx={{ '&:hover': { color: 'primary.main' } }}
              >
                Kebijakan Privasi
              </Link>
            </Stack>
          </Grid>

          {/* Contact Info */}
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              Kontak Kami
            </Typography>
            <Stack spacing={2}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <LocationIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                <Typography variant="body2" color="grey.400">
                  Jl. Gatot Subroto Kav.96, Jakarta Selatan 12780
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <PhoneIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                <Typography variant="body2" color="grey.400">
                  +6221 7992325 (PMI Pusat)
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <EmailIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                <Typography variant="body2" color="grey.400">
                  info@darahkita.id
                </Typography>
              </Box>
            </Stack>

            {/* Newsletter */}
            <Box sx={{ mt: 3 }}>
              <Typography variant="body2" sx={{ mb: 1, color: 'grey.400' }}>
                Dapatkan update terbaru dari kami
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  size="small"
                  placeholder="Email Anda"
                  variant="outlined"
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.1)',
                    borderRadius: 1,
                    '& .MuiOutlinedInput-root': {
                      color: 'white',
                      '& fieldset': { borderColor: 'grey.700' },
                      '&:hover fieldset': { borderColor: 'primary.main' },
                    }
                  }}
                />
                <Button 
                  variant="contained" 
                  sx={{ 
                    bgcolor: 'primary.main',
                    '&:hover': { bgcolor: 'primary.dark' }
                  }}
                >
                  Kirim
                </Button>
              </Box>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3, borderColor: 'grey.800' }} />

        {/* Bottom Bar */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2
        }}>
          <Typography variant="body2" color="grey.500">
            © {currentYear} DarahKita. All rights reserved.
          </Typography>
          <Typography variant="body2" color="grey.500">
            Made with ❤️ for humanity
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Link href="#" color="grey.500" underline="hover" sx={{ fontSize: '0.8rem' }}>
              Terms of Service
            </Link>
            <Link href="#" color="grey.500" underline="hover" sx={{ fontSize: '0.8rem' }}>
              Privacy Policy
            </Link>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;