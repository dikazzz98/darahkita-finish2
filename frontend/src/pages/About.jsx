import React from 'react';
import {
  Container,
  Typography,
  Grid,
  Paper,
  Box,
  Avatar,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Button,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Bloodtype,
  Favorite,
  VolunteerActivism,
  School,
  History,
  Visibility,
  Assignment,
  Group,
  LocationOn,
  Phone,
  Email,
  CheckCircle,
  Timeline,
  Diversity3
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

const About = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const milestones = [
    { year: '1945', title: 'Berdirinya PMI', description: 'Palang Merah Indonesia didirikan atas prakarsa Presiden Soekarno' },
    { year: '1950', title: 'Diakui Internasional', description: 'PMI diakui oleh Komite Internasional Palang Merah' },
    { year: '2018', title: 'Peluncuran AyoDonor', description: 'Aplikasi donor darah pertama dari PMI' },
    { year: '2026', title: 'DarahKita', description: 'Platform terintegrasi untuk kemudahan donor darah' }
  ];

  const values = [
    {
      icon: <Favorite sx={{ fontSize: 40 }} />,
      title: 'Kemanusiaan',
      description: 'Mengedepankan nilai-nilai kemanusiaan tanpa membedakan suku, agama, ras, dan golongan'
    },
    {
      icon: <Diversity3 sx={{ fontSize: 40 }} />,
      title: 'Kesukarelaan',
      description: 'Digerakkan oleh semangat kesukarelaan dan kepedulian terhadap sesama'
    },
    {
      icon: <Bloodtype sx={{ fontSize: 40 }} />,
      title: 'Kesatuan',
      description: 'Bersatu dalam misi mulia menyediakan darah bagi yang membutuhkan'
    },
    {
      icon: <School sx={{ fontSize: 40 }} />,
      title: 'Profesionalisme',
      description: 'Didukung tenaga medis profesional dan standar operasional yang ketat'
    }
  ];

  const team = [
    {
      name: 'Andika Pratama Putra',
      role: 'Ketua Tim',
      image: '/images/Andika.jpeg',
      expertise: 'Ketua tim program donor darah dan pengembangan platform digital'
    },
    {
      name: 'Farras Ataya',
      role: 'Front end Developer',
      image: '/images/Farras.jpg',
      expertise: 'Developer utama untuk antarmuka pengguna dan pengalaman pengguna aplikasi DarahKita'
    },
    {
      name: 'Mutiara Zahra',
      role: 'User Experience Designer',
      image: '/images/Mutiara.jpeg',
      expertise: 'Desainer Website, dan juga bertanggung jawab untuk dokumentasi proyek'
    },
    {
      name: 'Luthfi Abdillah',
      role: 'Back end Developer',
      image: '/images/Luthfi.jpeg',
      expertise: 'Developer utama untuk integrasi sistem dan manajemen data donor darah'
    }
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          bgcolor: 'primary.main',
          color: 'white',
          py: { xs: 8, md: 12 },
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Typography 
                variant="h2" 
                sx={{ 
                  fontWeight: 800, 
                  mb: 2,
                  fontSize: { xs: '2.5rem', md: '3.5rem' }
                }}
              >
                Tentang <Box component="span" sx={{ color: 'yellow' }}>DarahKita</Box>
              </Typography>
              <Typography variant="h5" sx={{ mb: 3, opacity: 0.9 }}>
                Bersama PMI Wujudkan Indonesia Sehat
              </Typography>
              <Typography variant="body1" sx={{ mb: 4, opacity: 0.8, maxWidth: 600 }}>
                DarahKita adalah platform digital dari Palang Merah Indonesia yang bertujuan 
                memudahkan akses donor darah dan informasi transfusi darah bagi seluruh masyarakat Indonesia.
              </Typography>
              <Button
                variant="contained"
                size="large"
                sx={{
                  bgcolor: 'white',
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'grey.100' }
                }}
                component={Link}
                to="/register"
              >
                Gabung Sekarang
              </Button>
            </Grid>
            <Grid item xs={12} md={5}>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Bloodtype sx={{ fontSize: 300, opacity: 0.2 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Mission & Vision */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Paper 
              elevation={3} 
              sx={{ 
                p: 4, 
                height: '100%',
                borderTop: '4px solid',
                borderColor: 'primary.main'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                  <Visibility />
                </Avatar>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  Visi
                </Typography>
              </Box>
              <Typography variant="h6" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                `&quot`Menjadi platform digital terdepan dalam pelayanan donor darah 
                yang terintegrasi, cepat, dan mudah diakses seluruh masyarakat Indonesia`&quot`
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper 
              elevation={3} 
              sx={{ 
                p: 4, 
                height: '100%',
                borderTop: '4px solid',
                borderColor: 'primary.main'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                  <Assignment />
                </Avatar>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  Misi
                </Typography>
              </Box>
              <List>
                {[
                  'Memudahkan akses informasi stok darah real-time',
                  'Menghubungkan pendonor dengan penerima secara cepat',
                  'Mengedukasi masyarakat tentang pentingnya donor darah',
                  'Mendukung program PMI dalam pelayanan transfusi darah',
                  'Membangun komunitas donor darah yang solid'
                ].map((item, index) => (
                  <ListItem key={index} sx={{ px: 0 }}>
                    <ListItemIcon>
                      <CheckCircle color="primary" />
                    </ListItemIcon>
                    <ListItemText primary={item} />
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* History Timeline */}
      <Box sx={{ bgcolor: 'grey.50', py: 8 }}>
        <Container maxWidth="lg">
          <Typography variant="h3" align="center" gutterBottom sx={{ fontWeight: 700 }}>
            Perjalanan <Box component="span" sx={{ color: 'primary.main' }}>Kami</Box>
          </Typography>
          <Typography variant="h6" align="center" color="text.secondary" paragraph sx={{ mb: 6 }}>
            Dari masa ke masa, terus berkembang untuk kemanusiaan
          </Typography>

          <Grid container spacing={3}>
            {milestones.map((item, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card sx={{ textAlign: 'center', height: '100%' }}>
                  <CardContent>
                    <Typography 
                      variant="h2" 
                      color="primary" 
                      sx={{ fontWeight: 700, mb: 2 }}
                    >
                      {item.year}
                    </Typography>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      {item.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Values */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" align="center" gutterBottom sx={{ fontWeight: 700 }}>
          Nilai-Nilai <Box component="span" sx={{ color: 'primary.main' }}>Kami</Box>
        </Typography>
        <Typography variant="h6" align="center" color="text.secondary" paragraph sx={{ mb: 6 }}>
          Prinsip yang menjadi fondasi setiap langkah kami
        </Typography>

        <Grid container spacing={4}>
          {values.map((value, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card 
                sx={{ 
                  height: '100%', 
                  textAlign: 'center',
                  transition: 'transform 0.3s',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: 6
                  }
                }}
              >
                <CardContent>
                  <Avatar 
                    sx={{ 
                      bgcolor: 'primary.main', 
                      width: 80, 
                      height: 80, 
                      mx: 'auto', 
                      mb: 2 
                    }}
                  >
                    {value.icon}
                  </Avatar>
                  <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                    {value.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {value.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Team */}
      <Box sx={{ bgcolor: 'grey.50', py: 8 }}>
        <Container maxWidth="lg">
          <Typography variant="h3" align="center" gutterBottom sx={{ fontWeight: 700 }}>
            Tim <Box component="span" sx={{ color: 'primary.main' }}>Kami</Box>
          </Typography>
          <Typography variant="h6" align="center" color="text.secondary" paragraph sx={{ mb: 6 }}>
            Profesional yang berdedikasi untuk pelayanan terbaik
          </Typography>

          <Grid container spacing={4}>
            {team.map((member, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card sx={{ textAlign: 'center' }}>
                  <Box sx={{ p: 2 }}>
                    <Avatar
                      src={member.image}
                      sx={{ 
                        width: 150, 
                        height: 150, 
                        mx: 'auto', 
                        mb: 2,
                        border: '4px solid',
                        borderColor: 'primary.main'
                      }}
                    />
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      {member.name}
                    </Typography>
                    <Typography variant="subtitle2" color="primary" gutterBottom>
                      {member.role}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {member.expertise}
                    </Typography>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Contact Information */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
                Hubungi <Box component="span" sx={{ color: 'primary.main' }}>Kami</Box>
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 4 }}>
                Kantor Pusat Palang Merah Indonesia siap melayani Anda
              </Typography>
              
              <List>
                <ListItem>
                  <ListItemIcon>
                    <LocationOn color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Alamat"
                    secondary="Jl. Gatot Subroto Kav.96, Jakarta Selatan 12780"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Phone color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Telepon"
                    secondary="+62 853-2185-1127 (Andika Pratama Putra)"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Email color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Email"
                    secondary="CFS295D6Y559@student.devacademy.id"
                  />
                </ListItem>
              </List>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box
                component="iframe"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.421488635706!2d106.845614!3d-6.223611!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f3916a2b3b5b%3A0x3b9e2f1c9e9b9b9b!2sPMI%20Pusat!5e0!3m2!1sid!2sid!4v1620000000000!5m2!1sid!2sid"
                sx={{
                  width: '100%',
                  height: 300,
                  border: 0,
                  borderRadius: 2
                }}
                allowFullScreen
                loading="lazy"
              />
            </Grid>
          </Grid>
        </Paper>
      </Container>

      {/* Statistics */}
      <Box sx={{ bgcolor: 'primary.main', color: 'white', py: 6 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} justifyContent="center">
            <Grid item xs={6} md={3} sx={{ textAlign: 'center' }}>
              <Typography variant="h2" sx={{ fontWeight: 700 }}>
                500K+
              </Typography>
              <Typography variant="h6">Pendonor Aktif</Typography>
            </Grid>
            <Grid item xs={6} md={3} sx={{ textAlign: 'center' }}>
              <Typography variant="h2" sx={{ fontWeight: 700 }}>
                1.2M
              </Typography>
              <Typography variant="h6">Kantong Darah</Typography>
            </Grid>
            <Grid item xs={6} md={3} sx={{ textAlign: 'center' }}>
              <Typography variant="h2" sx={{ fontWeight: 700 }}>
                150+
              </Typography>
              <Typography variant="h6">Rumah Sakit</Typography>
            </Grid>
            <Grid item xs={6} md={3} sx={{ textAlign: 'center' }}>
              <Typography variant="h2" sx={{ fontWeight: 700 }}>
                34
              </Typography>
              <Typography variant="h6">Provinsi</Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default About;