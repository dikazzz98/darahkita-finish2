import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Typography,
  Button,
  Card,
  CardContent,
  Box,
  Paper,
  Avatar,
  TextField,
  InputAdornment,
  useTheme,
  useMediaQuery,
  IconButton,
  Fab,
  Zoom
} from '@mui/material';
import {
  Bloodtype,
  Favorite,
  LocationOn,
  Search,
  VolunteerActivism,
  LocalHospital,
  Article,
  ArrowUpward,
  Speed as SpeedIcon,
  Group as GroupIcon,
  WaterDrop as WaterDropIcon
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ImageSlider from '../components/ImageSlider';
import StatisticsCard from '../components/StatisticsCard';
import BloodTypeCard from '../components/BloodTypeCard';
import NewsCard from '../components/NewsCard';
import SearchBar from '../components/SearchBar';

const Home = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [bloodStock, setBloodStock] = useState({
    'A+': 45, 'B+': 32, 'O+': 12, 'AB+': 8,
    'A-': 5, 'B-': 3, 'O-': 2, 'AB-': 1
  });
  const [news, setNews] = useState([]);
  const [statistics, setStatistics] = useState({
    totalDonors: 1250,
    totalRequests: 890,
    totalHospitals: 156,
    successRate: 94
  });
  const [loading, setLoading] = useState(true);

  // Hero slider images
  const heroImages = [
    {
      src: 'https://images.unsplash.com/photo-1615461066841-6116e61058f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
      alt: 'Donor Darah',
      caption: {
        title: 'Setetes Darah Anda, Sejuta Harapan',
        description: 'Bergabunglah dengan jutaan pahlawan yang telah menyelamatkan nyawa melalui donor darah'
      }
    },
    {
      src: 'https://images.unsplash.com/photo-1579154204601-01588f9a2b25?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
      alt: 'Tim Medis PMI',
      caption: {
        title: 'Bersama PMI untuk Kemanusiaan',
        description: 'Didukung oleh tenaga medis profesional dan relawan di seluruh Indonesia'
      }
    },
    {
      src: 'https://images.unsplash.com/photo-1584515933487-779824d29309?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
      alt: 'Rumah Sakit',
      caption: {
        title: 'Terintegrasi dengan 150+ Rumah Sakit',
        description: 'Bekerjasama dengan rumah sakit dan UDD PMI di seluruh Indonesia'
      }
    }
  ];

  useEffect(() => {
    fetchBloodStock();
    fetchNews();
    
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchBloodStock = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/blood-stock/Makassar');
      const grouped = response.data.reduce((acc, curr) => {
        acc[curr.blood_type] = (acc[curr.blood_type] || 0) + curr.quantity;
        return acc;
      }, {});
      setBloodStock(grouped);
    } catch (error) {
      console.error('Error fetching blood stock:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchNews = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/news');
      setNews(response.data.slice(0, 3));
    } catch (error) {
      console.error('Error fetching news:', error);
    }
  };

  const handleSearch = (query) => {
    navigate(`/stock?search=${query}`);
  };

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const popularSearches = ['Jakarta', 'Surabaya', 'Bandung', 'A+', 'O-', 'Rhesus Negatif'];

  return (
    <Box>
      {/* Hero Section with Slider */}
      <Box sx={{ position: 'relative' }}>
        <ImageSlider 
          images={heroImages}
          autoPlay
          interval={6000}
          height={isMobile ? 300 : 500}
          showCaption
        />
        
        {/* Overlay Search */}
        <Container 
          maxWidth="md" 
          sx={{ 
            position: 'relative', 
            mt: { xs: -5, md: -8 },
            mb: 4,
            zIndex: 10
          }}
        >
          <Paper 
            elevation={6} 
            sx={{ 
              p: { xs: 2, md: 4 }, 
              borderRadius: 4,
              bgcolor: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(10px)'
            }}
          >
            <Typography variant="h5" gutterBottom align="center" sx={{ fontWeight: 600 }}>
              Cari Stok Darah atau Lokasi Donor
            </Typography>
            <SearchBar 
              onSearch={handleSearch}
              placeholder="Masukkan kota, rumah sakit, atau golongan darah..."
              popularSearches={popularSearches}
            />
          </Paper>
        </Container>
      </Box>

      {/* Statistics Section */}
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={6} md={3}>
            <StatisticsCard
              title="Total Pendonor"
              value={statistics.totalDonors}
              icon={<GroupIcon sx={{ fontSize: 30, color: 'primary.main' }} />}
              trend={12}
              color="primary"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatisticsCard
              title="Permintaan Darah"
              value={statistics.totalRequests}
              icon={<Bloodtype sx={{ fontSize: 30, color: 'error.main' }} />}
              trend={-5}
              color="error"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatisticsCard
              title="Rumah Sakit Mitra"
              value={statistics.totalHospitals}
              icon={<LocalHospital sx={{ fontSize: 30, color: 'success.main' }} />}
              trend={8}
              color="success"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatisticsCard
              title="Tingkat Keberhasilan"
              value={`${statistics.successRate}%`}
              icon={<SpeedIcon sx={{ fontSize: 30, color: 'info.main' }} />}
              trend={2}
              color="info"
            />
          </Grid>
        </Grid>
      </Container>

      {/* Blood Stock Section */}
      <Box sx={{ bgcolor: 'grey.50', py: 8 }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography variant="h3" gutterBottom sx={{ fontWeight: 700 }}>
              Stok Darah <Box component="span" sx={{ color: 'primary.main' }}>Hari Ini</Box>
            </Typography>
            <Typography variant="h6" color="text.secondary" paragraph>
              Update real-time dari PMI dan rumah sakit mitra di seluruh Indonesia
            </Typography>
          </Box>

          <Grid container spacing={2}>
            {['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-', 'AB-'].map((type) => (
              <Grid item xs={6} sm={3} md={3} key={type}>
                <BloodTypeCard
                  bloodType={type}
                  quantity={bloodStock[type] || 0}
                  maxQuantity={100}
                  lastUpdated={new Date()}
                  onClick={() => navigate(`/stock?type=${type}`)}
                />
              </Grid>
            ))}
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <Button
              variant="outlined"
              size="large"
              component={Link}
              to="/stock"
              startIcon={<Search />}
              sx={{ borderRadius: 30, px: 4 }}
            >
              Lihat Detail Stok Darah
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" align="center" gutterBottom sx={{ fontWeight: 700 }}>
          Mengapa <Box component="span" sx={{ color: 'primary.main' }}>DarahKita</Box>?
        </Typography>
        <Typography variant="h6" align="center" color="text.secondary" paragraph sx={{ mb: 6 }}>
          Platform donor darah yang memudahkan Anda menolong sesama
        </Typography>

        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Card 
              sx={{ 
                height: '100%', 
                textAlign: 'center', 
                p: 4,
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: 6
                }
              }}
            >
              <Avatar 
                sx={{ 
                  bgcolor: 'primary.main', 
                  width: 80, 
                  height: 80, 
                  mx: 'auto', 
                  mb: 3,
                  boxShadow: '0 8px 20px rgba(198,40,40,0.3)'
                }}
              >
                <LocationOn sx={{ fontSize: 40 }} />
              </Avatar>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Cari Donor Terdekat
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Temukan pendonor dan rumah sakit terdekat dengan lokasi Anda menggunakan fitur pencarian berbasis GPS real-time
              </Typography>
              <Button 
                variant="text" 
                color="primary"
                component={Link}
                to="/blood-request"
              >
                Coba Sekarang →
              </Button>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card 
              sx={{ 
                height: '100%', 
                textAlign: 'center', 
                p: 4,
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: 6
                }
              }}
            >
              <Avatar 
                sx={{ 
                  bgcolor: 'primary.main', 
                  width: 80, 
                  height: 80, 
                  mx: 'auto', 
                  mb: 3,
                  boxShadow: '0 8px 20px rgba(198,40,40,0.3)'
                }}
              >
                <VolunteerActivism sx={{ fontSize: 40 }} />
              </Avatar>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Donasi Darah Mudah
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Daftar sebagai pendonor, jadwalkan donasi, dan dapatkan notifikasi saat darah Anda dibutuhkan
              </Typography>
              <Button 
                variant="text" 
                color="primary"
                component={Link}
                to="/register"
              >
                Daftar Donor →
              </Button>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card 
              sx={{ 
                height: '100%', 
                textAlign: 'center', 
                p: 4,
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: 6
                }
              }}
            >
              <Avatar 
                sx={{ 
                  bgcolor: 'primary.main', 
                  width: 80, 
                  height: 80, 
                  mx: 'auto', 
                  mb: 3,
                  boxShadow: '0 8px 20px rgba(198,40,40,0.3)'
                }}
              >
                <Favorite sx={{ fontSize: 40 }} />
              </Avatar>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Rhesus Negatif
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Komunitas khusus untuk pemilik rhesus negatif, saling mendukung dan terhubung saat dibutuhkan
              </Typography>
              <Button 
                variant="text" 
                color="primary"
                component={Link}
                to="/rhesus-negatif"
              >
                Gabung Komunitas →
              </Button>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* Mobile Donor Locations */}
      <Box sx={{ bgcolor: 'primary.main', color: 'white', py: 8 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h3" gutterBottom sx={{ fontWeight: 700 }}>
                Lokasi Donor Mobile
              </Typography>
              <Typography variant="h6" paragraph sx={{ opacity: 0.9 }}>
                Unit Donor Darah keliling siap melayani Anda di berbagai kota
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
                to="/donor-info"
              >
                Cari Lokasi Terdekat
              </Button>
            </Grid>
            <Grid item xs={12} md={6}>
              <Grid container spacing={2}>
                {[
                  { prov: 'Jawa Timur', count: 27 },
                  { prov: 'Jawa Tengah', count: 20 },
                  { prov: 'Jawa Barat', count: 13 },
                  { prov: 'Bali', count: 5 },
                  { prov: 'Banten', count: 4 },
                  { prov: 'Sumatera Utara', count: 3 }
                ].map((item) => (
                  <Grid item xs={4} key={item.prov}>
                    <Paper 
                      sx={{ 
                        p: 2, 
                        textAlign: 'center',
                        bgcolor: 'rgba(255,255,255,0.1)',
                        color: 'white',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.2)'
                      }}
                    >
                      <Typography variant="h4" sx={{ fontWeight: 700 }}>
                        {item.count}
                      </Typography>
                      <Typography variant="body2">
                        {item.prov}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* News Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h3" sx={{ fontWeight: 700 }}>
            Berita & <Box component="span" sx={{ color: 'primary.main' }}>Artikel</Box>
          </Typography>
          <Button 
            component={Link} 
            to="/news"
            endIcon={<Article />}
          >
            Lihat Semua
          </Button>
        </Box>

        <Grid container spacing={3}>
          {news.map((item) => (
            <Grid item xs={12} md={4} key={item.id}>
              <NewsCard news={item} />
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Rhesus Negatif Section */}
      <Box sx={{ bgcolor: 'grey.900', color: 'white', py: 8 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography variant="h3" gutterBottom sx={{ fontWeight: 700 }}>
                Donorkan Darahmu, <Box component="span" sx={{ color: 'primary.main' }}>Kenali Rhesusmu</Box>
              </Typography>
              <Typography variant="h6" paragraph sx={{ opacity: 0.9, mb: 3 }}>
                Bergabung dengan komunitas Rhesus Negatif Indonesia. 
                Bersama kita saling mendukung sesama pemilik rhesus negatif yang langka di Indonesia.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="contained"
                  size="large"
                  sx={{ 
                    bgcolor: 'primary.main',
                    '&:hover': { bgcolor: 'primary.dark' }
                  }}
                  component={Link}
                  to="/rhesus-negatif"
                >
                  Info Lebih Lanjut
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  sx={{ 
                    borderColor: 'white', 
                    color: 'white',
                    '&:hover': { borderColor: 'primary.main', color: 'primary.main' }
                  }}
                >
                  @rhesusnegatifindonesia
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box 
                sx={{ 
                  display: 'flex', 
                  justifyContent: 'center',
                  position: 'relative'
                }}
              >
                <WaterDropIcon sx={{ fontSize: 200, opacity: 0.2, color: 'primary.main' }} />
                <Typography 
                  variant="h2" 
                  sx={{ 
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    fontWeight: 700,
                    color: 'primary.main'
                  }}
                >
                  RH-
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Paper 
          elevation={6}
          sx={{ 
            p: { xs: 4, md: 6 }, 
            borderRadius: 4,
            background: 'linear-gradient(135deg, #c62828 0%, #b71c1c 100%)',
            color: 'white',
            textAlign: 'center'
          }}
        >
          <Typography variant="h3" gutterBottom sx={{ fontWeight: 700 }}>
            Siap Menjadi Pahlawan?
          </Typography>
          <Typography variant="h6" paragraph sx={{ opacity: 0.9, mb: 4 }}>
            Setiap tetes darah Anda berarti bagi mereka yang membutuhkan
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="contained"
              size="large"
              sx={{ 
                bgcolor: 'white', 
                color: 'primary.main',
                px: 4,
                py: 1.5,
                '&:hover': { bgcolor: 'grey.100' }
              }}
              component={Link}
              to="/register"
            >
              Daftar Jadi Donor
            </Button>
            <Button
              variant="outlined"
              size="large"
              sx={{ 
                borderColor: 'white', 
                color: 'white',
                px: 4,
                py: 1.5,
                '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' }
              }}
              component={Link}
              to="/blood-request"
            >
              Butuh Darah
            </Button>
          </Box>
        </Paper>
      </Container>

      {/* Scroll to Top Button */}
      <Zoom in={showScrollTop}>
        <Fab
          color="primary"
          sx={{
            position: 'fixed',
            bottom: 100,
            right: 20,
            zIndex: 1000,
            boxShadow: 3
          }}
          onClick={handleScrollTop}
        >
          <ArrowUpward />
        </Fab>
      </Zoom>
    </Box>
  );
};

export default Home;