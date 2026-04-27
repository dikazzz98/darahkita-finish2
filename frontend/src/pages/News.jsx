import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Paper,
  Box,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Button,
  Chip,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  Divider,
  Avatar,
  IconButton,
  Skeleton,
  Alert,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Search,
  CalendarToday,
  Person,
  Visibility,
  Share,
  Bookmark,
  BookmarkBorder,
  FilterList,
  Sort,
  AccessTime
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import axios from 'axios';
import NewsCard from '../components/NewsCard';
import ImageSlider from '../components/ImageSlider';

const News = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [bookmarked, setBookmarked] = useState([]);
  const [featuredNews, setFeaturedNews] = useState([]);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const categories = [
    { value: 'all', label: 'Semua Berita' },
    { value: 'berita', label: 'Berita PMI' },
    { value: 'artikel', label: 'Artikel Kesehatan' },
    { value: 'pengumuman', label: 'Pengumuman' },
    { value: 'kegiatan', label: 'Kegiatan' }
  ];

  const sortOptions = [
    { value: 'latest', label: 'Terbaru' },
    { value: 'popular', label: 'Terpopuler' },
    { value: 'trending', label: 'Trending' }
  ];

  useEffect(() => {
    fetchNews();
    fetchFeaturedNews();
  }, [category, sortBy, page]);

  const fetchNews = async () => {
    setLoading(true);
    try {
      // Mock data for demonstration
      const mockNews = generateMockNews();
      setNews(mockNews);
      setTotalPages(Math.ceil(mockNews.length / 9));
    } catch (error) {
      setError('Gagal memuat berita. Silakan coba lagi.');
      console.error('Error fetching news:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeaturedNews = () => {
    const featured = generateMockNews().slice(0, 3);
    setFeaturedNews(featured);
  };

  const generateMockNews = () => {
    const titles = [
      'DEMAK MASIH TERGENANG, PMI SOLO KIRIM TIM MEDIS DAN LOGISTIK',
      'PENGGALANGAN DANA UNTUK KORBAN BANJIR DEMAK',
      '4 TAHUN BERTAHAN MELAWAN PENYAKIT LANGKA, IMMANUEL BUTUH 180 JUTA',
      'PMI JAKARTA BUKA LAYANAN DONOR DARAH 24 JAM',
      'KOMUNITAS RHESUS NEGATIF GELAR DONOR DARAH MASSAL',
      'PENTINGNYA MENGETAHUI GOLONGAN DARAH DAN RHESUS',
      'PMI TARGETKAN 4 JUTA KANTONG DARAH TAHUN INI',
      'TEKNOLOGI TERBARU DALAM PENGOLAHAN DARAH',
      'REKRUTMEN RELAWAN PMI DIBUKA UNTUK UMUM'
    ];

    const contents = [
      'Dua Kabupaten di Provinsi Jawa Tengah yakni Grobogan dan Demak yang diterjang banjir pada awal Februari kemarin, hingga saat ini di Kabupaten Demak masih ada ratusan rumah terendam...',
      'Donasi yang terkumpul akan disalurkan kepada korban bencana alam melalui PMI setempat. Masyarakat dapat berdonasi melalui rekening resmi PMI...',
      'Seorang anak berusia 4 tahun harus berjuang melawan penyakit langka. Keluarga membutuhkan bantuan biaya pengobatan sebesar 180 juta rupiah...',
      'Dalam rangka memperingati hari donor darah sedunia, PMI Jakarta membuka layanan donor darah 24 jam selama satu minggu penuh...',
      'Komunitas Rhesus Negatif Indonesia mengadakan acara donor darah massal di 10 kota sekaligus. Acara ini diikuti oleh ratusan pendonor...',
      'Mengetahui golongan darah dan rhesus sangat penting, terutama dalam keadaan darurat transfusi darah. Masyarakat diimbau untuk memeriksakan golongan darahnya...',
      'PMI menargetkan pengumpulan 4 juta kantong darah sepanjang tahun ini. Target ini meningkat 10% dari tahun sebelumnya...',
      'PMI mengimplementasikan teknologi terkini dalam proses pengolahan darah untuk menjamin kualitas dan keamanan produk darah...',
      'PMI membuka rekrutmen relawan untuk berbagai bidang, mulai dari tenaga medis hingga administrasi. Pendaftaran dibuka hingga akhir bulan ini...'
    ];

    const images = [
      'https://images.unsplash.com/photo-1544027993-37dbfe44362b?ixlib=rb-4.0.3',
      'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?ixlib=rb-4.0.3',
      'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?ixlib=rb-4.0.3',
      'https://images.unsplash.com/photo-1612277795421-9bc7706a4a34?ixlib=rb-4.0.3',
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-4.0.3'
    ];

    return titles.map((title, index) => ({
      id: index + 1,
      title,
      content: contents[index % contents.length],
      summary: contents[index % contents.length].substring(0, 150) + '...',
      image_url: images[index % images.length],
      category: categories[Math.floor(Math.random() * 4) + 1].value,
      author: 'Admin PMI',
      author_image: 'https://randomuser.me/api/portraits/men/1.jpg',
      published_at: new Date(Date.now() - Math.random() * 30 * 86400000),
      views: Math.floor(Math.random() * 10000),
      likes: Math.floor(Math.random() * 500),
      comments: Math.floor(Math.random() * 100)
    }));
  };

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleBookmark = (id) => {
    if (bookmarked.includes(id)) {
      setBookmarked(bookmarked.filter(item => item !== id));
    } else {
      setBookmarked([...bookmarked, id]);
    }
  };

  const filteredNews = news.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = category === 'all' || item.category === category;
    return matchesSearch && matchesCategory;
  });

  const handleShare = async (item) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: item.title,
          text: item.summary,
          url: window.location.origin + `/news/${item.id}`
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback - copy to clipboard
      navigator.clipboard.writeText(window.location.origin + `/news/${item.id}`);
      alert('Link berita telah disalin!');
    }
  };

  return (
    <Box>
      {/* Hero Section with Slider */}
      <Box sx={{ position: 'relative', mb: 4 }}>
        <ImageSlider
          images={featuredNews.map(item => ({
            src: item.image_url,
            alt: item.title,
            caption: {
              title: item.title,
              description: item.summary
            }
          }))}
          autoPlay
          interval={5000}
          height={400}
          showCaption
        />
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" gutterBottom sx={{ fontWeight: 700 }}>
            Berita & <Box component="span" sx={{ color: 'primary.main' }}>Artikel</Box>
          </Typography>
          <Typography variant="h6" color="text.secondary" paragraph>
            Informasi terbaru seputar kegiatan PMI dan edukasi kesehatan
          </Typography>
        </Box>

        {/* Search and Filter Bar */}
        <Paper elevation={2} sx={{ p: 2, mb: 4 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Cari berita atau artikel..."
                value={searchTerm}
                onChange={handleSearch}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  )
                }}
                size="small"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Kategori</InputLabel>
                <Select
                  value={category}
                  label="Kategori"
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map(cat => (
                    <MenuItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Urutkan</InputLabel>
                <Select
                  value={sortBy}
                  label="Urutkan"
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  {sortOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {/* Category Chips */}
        <Box sx={{ display: 'flex', gap: 1, mb: 4, flexWrap: 'wrap' }}>
          <Chip
            label="Semua"
            onClick={() => setCategory('all')}
            color={category === 'all' ? 'primary' : 'default'}
            clickable
          />
          {categories.slice(1).map(cat => (
            <Chip
              key={cat.value}
              label={cat.label}
              onClick={() => setCategory(cat.value)}
              color={category === cat.value ? 'primary' : 'default'}
              clickable
            />
          ))}
        </Box>

        {/* Loading State */}
        {loading && (
          <Grid container spacing={3}>
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <Grid item xs={12} md={4} key={item}>
                <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
                <Skeleton variant="text" height={30} sx={{ mt: 1 }} />
                <Skeleton variant="text" height={20} width="60%" />
              </Grid>
            ))}
          </Grid>
        )}

        {/* Error State */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* News Grid */}
        {!loading && !error && (
          <>
            <Grid container spacing={3}>
              {filteredNews
                .slice((page - 1) * 9, page * 9)
                .map((item) => (
                  <Grid item xs={12} md={4} key={item.id}>
                    <Card 
                      sx={{ 
                        height: '100%', 
                        display: 'flex', 
                        flexDirection: 'column',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: 4
                        }
                      }}
                    >
                      <CardMedia
                        component="img"
                        height="200"
                        image={item.image_url}
                        alt={item.title}
                        sx={{ objectFit: 'cover' }}
                      />
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Chip 
                            label={categories.find(c => c.value === item.category)?.label}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <AccessTime fontSize="small" color="action" />
                            <Typography variant="caption" color="text.secondary">
                              {new Date(item.published_at).toLocaleDateString('id-ID')}
                            </Typography>
                          </Box>
                        </Box>

                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                          {item.title}
                        </Typography>
                        
                        <Typography variant="body2" color="text.secondary" paragraph>
                          {item.summary}
                        </Typography>

                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar src={item.author_image} sx={{ width: 24, height: 24 }} />
                            <Typography variant="caption" color="text.secondary">
                              {item.author}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                              <Visibility fontSize="small" sx={{ fontSize: 16 }} />
                              <Typography variant="caption">{item.views}</Typography>
                            </Box>
                          </Box>
                        </Box>
                      </CardContent>

                      <CardActions sx={{ p: 2, pt: 0, justifyContent: 'space-between' }}>
                        <Button 
                          component={Link} 
                          to={`/news/${item.id}`}
                          size="small"
                          color="primary"
                        >
                          Baca Selengkapnya
                        </Button>
                        <Box>
                          <IconButton 
                            size="small"
                            onClick={() => handleBookmark(item.id)}
                          >
                            {bookmarked.includes(item.id) ? <Bookmark color="primary" /> : <BookmarkBorder />}
                          </IconButton>
                          <IconButton 
                            size="small"
                            onClick={() => handleShare(item)}
                          >
                            <Share />
                          </IconButton>
                        </Box>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
            </Grid>

            {/* Pagination */}
            {filteredNews.length > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Pagination 
                  count={Math.ceil(filteredNews.length / 9)} 
                  page={page}
                  onChange={(e, val) => setPage(val)}
                  color="primary"
                  size={isMobile ? 'small' : 'medium'}
                />
              </Box>
            )}

            {/* No Results */}
            {filteredNews.length === 0 && (
              <Paper sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Tidak ada berita ditemukan
                </Typography>
                <Typography variant="body2" color="text.disabled">
                  Coba gunakan kata kunci pencarian yang berbeda
                </Typography>
              </Paper>
            )}
          </>
        )}

        {/* Newsletter Subscription */}
        <Paper 
          elevation={3} 
          sx={{ 
            mt: 6, 
            p: 4, 
            bgcolor: 'primary.main', 
            color: 'white',
            borderRadius: 2
          }}
        >
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Dapatkan Update Terbaru dari PMI
              </Typography>
              <Typography variant="body1" paragraph>
                Berlangganan newsletter kami untuk menerima informasi terbaru seputar donor darah, 
                kegiatan PMI, dan artikel kesehatan menarik lainnya.
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  fullWidth
                  placeholder="Email Anda"
                  size="small"
                  sx={{
                    bgcolor: 'white',
                    borderRadius: 1,
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: 'transparent' }
                    }
                  }}
                />
                <Button 
                  variant="contained" 
                  sx={{ 
                    bgcolor: 'white', 
                    color: 'primary.main',
                    '&:hover': { bgcolor: 'grey.100' }
                  }}
                >
                  Kirim
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Box>
  );
};

export default News;