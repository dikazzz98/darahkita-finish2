import React, { useState, useEffect } from 'react';
import {
  Divider,
  Container,
  Typography,
  Grid,
  Paper,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Button,
  Chip,
  ToggleButton,
  ToggleButtonGroup,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Slider,
  CircularProgress,
  Alert,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Search,
  FilterList,
  Bloodtype,
  LocationOn,
  Refresh,
  Download,
  ViewModule,
  ViewList,
  Map as MapIcon
} from '@mui/icons-material';
import axios from 'axios';
import BloodTypeCard from '../components/BloodTypeCard';
import BloodStockTable from '../components/BloodStockTable';
import MapComponent from '../components/MapComponent';
import SearchBar from '../components/SearchBar';

const BloodStock = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [bloodStock, setBloodStock] = useState([]);
  const [filteredStock, setFilteredStock] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedBloodTypes, setSelectedBloodTypes] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [location, setLocation] = useState(null);
  const [distance, setDistance] = useState(50);
  const [showFilters, setShowFilters] = useState(!isMobile);
  
  const [filters, setFilters] = useState({
    city: '',
    bloodType: [],
    availability: 'all',
    hospitalType: 'all',
    sortBy: 'distance'
  });

  // Sample cities data
  const cities = [
    'Jakarta Pusat', 'Jakarta Selatan', 'Jakarta Barat', 'Jakarta Timur', 'Jakarta Utara',
    'Bandung', 'Surabaya', 'Medan', 'Makassar', 'Semarang', 'Yogyakarta', 'Denpasar'
  ];

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  useEffect(() => {
    fetchBloodStock();
    getUserLocation();
  }, []);

  useEffect(() => {
    filterBloodStock();
  }, [bloodStock, filters, location, distance]);

  const fetchBloodStock = async () => {
    setLoading(true);
    setError(null);
    try {
      // Mock data for demonstration
      const mockData = generateMockData();
      setBloodStock(mockData);
      setFilteredStock(mockData);
    } catch (error) {
      setError('Gagal memuat data stok darah. Silakan coba lagi.');
      console.error('Error fetching blood stock:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateMockData = () => {
    const hospitals = [
      'RSUP Dr. Cipto Mangunkusumo', 'RSUD Tarakan', 'RSUD Pasar Minggu',
      'PMI Jakarta Pusat', 'PMI Jakarta Selatan', 'RS Siloam', 'RS Pondok Indah',
      'RS Mayapada', 'RSUD Budhi Asih', 'RSUD Pasar Rebo'
    ];
    
    const data = [];
    for (let i = 0; i < 50; i++) {
      bloodTypes.forEach(type => {
        data.push({
          id: i * 10 + bloodTypes.indexOf(type),
          hospital_name: hospitals[Math.floor(Math.random() * hospitals.length)],
          city: cities[Math.floor(Math.random() * cities.length)],
          address: `Jl. Contoh No. ${i}, ${cities[Math.floor(Math.random() * cities.length)]}`,
          blood_type: type,
          quantity: Math.floor(Math.random() * 100),
          last_updated: new Date(Date.now() - Math.random() * 86400000),
          latitude: -6.2 + (Math.random() - 0.5) * 0.5,
          longitude: 106.8 + (Math.random() - 0.5) * 0.5,
          phone: `021-${Math.floor(Math.random() * 9000000 + 1000000)}`,
          distance: Math.random() * 50
        });
      });
    }
    return data;
  };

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
          // Default to Jakarta coordinates
          setLocation({ lat: -6.2088, lng: 106.8456 });
        }
      );
    }
  };

  const filterBloodStock = () => {
    let filtered = [...bloodStock];

    // Filter by city
    if (filters.city) {
      filtered = filtered.filter(item => 
        item.city.toLowerCase().includes(filters.city.toLowerCase())
      );
    }

    // Filter by blood type
    if (filters.bloodType.length > 0) {
      filtered = filtered.filter(item => 
        filters.bloodType.includes(item.blood_type)
      );
    }

    // Filter by availability
    if (filters.availability === 'available') {
      filtered = filtered.filter(item => item.quantity > 0);
    } else if (filters.availability === 'critical') {
      filtered = filtered.filter(item => item.quantity > 0 && item.quantity < 20);
    } else if (filters.availability === 'unavailable') {
      filtered = filtered.filter(item => item.quantity === 0);
    }

    // Filter by distance
    if (location) {
      filtered = filtered.filter(item => 
        item.distance <= distance
      );
    }

    // Sort
    filtered.sort((a, b) => {
      if (filters.sortBy === 'quantity') {
        return b.quantity - a.quantity;
      } else if (filters.sortBy === 'name') {
        return a.hospital_name.localeCompare(b.hospital_name);
      } else if (filters.sortBy === 'distance' && location) {
        return a.distance - b.distance;
      }
      return 0;
    });

    setFilteredStock(filtered);
  };

  const handleBloodTypeToggle = (type) => {
    const newSelection = selectedBloodTypes.includes(type)
      ? selectedBloodTypes.filter(t => t !== type)
      : [...selectedBloodTypes, type];
    setSelectedBloodTypes(newSelection);
    setFilters({ ...filters, bloodType: newSelection });
  };

  const handleRefresh = () => {
    fetchBloodStock();
  };

  const handleExport = () => {
    // Implement export functionality
    console.log('Exporting data...');
  };

  const getTotalStock = () => {
    return filteredStock.reduce((sum, item) => sum + item.quantity, 0);
  };

  const getAvailableLocations = () => {
    const locations = new Set(filteredStock.map(item => item.city));
    return locations.size;
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" gutterBottom sx={{ fontWeight: 700 }}>
          Stok <Box component="span" sx={{ color: 'primary.main' }}>Darah</Box>
        </Typography>
        <Typography variant="h6" color="text.secondary" paragraph>
          Pantau ketersediaan darah secara real-time di PMI dan rumah sakit seluruh Indonesia
        </Typography>
      </Box>

      {/* Search and Filter Bar */}
      <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <SearchBar
              onSearch={(query) => setFilters({ ...filters, city: query })}
              placeholder="Cari berdasarkan kota atau rumah sakit..."
              suggestions={cities}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              <Button
                variant={showFilters ? 'contained' : 'outlined'}
                startIcon={<FilterList />}
                onClick={() => setShowFilters(!showFilters)}
              >
                Filter
              </Button>
              <ToggleButtonGroup
                value={viewMode}
                exclusive
                onChange={(e, val) => val && setViewMode(val)}
                size="small"
              >
                <ToggleButton value="grid">
                  <ViewModule />
                </ToggleButton>
                <ToggleButton value="list">
                  <ViewList />
                </ToggleButton>
                <ToggleButton value="map">
                  <MapIcon />
                </ToggleButton>
              </ToggleButtonGroup>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={handleRefresh}
              >
                Refresh
              </Button>
              <Button
                variant="outlined"
                startIcon={<Download />}
                onClick={handleExport}
              >
                Export
              </Button>
            </Box>
          </Grid>
        </Grid>

        {/* Advanced Filters */}
        {showFilters && (
          <Box sx={{ mt: 3 }}>
            <Divider sx={{ mb: 3 }} />
            <Grid container spacing={3}>
              <Grid item xs={12} md={3}>
                <Typography variant="subtitle2" gutterBottom>
                  Golongan Darah
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {bloodTypes.map((type) => (
                    <Chip
                      key={type}
                      label={type}
                      onClick={() => handleBloodTypeToggle(type)}
                      color={selectedBloodTypes.includes(type) ? 'primary' : 'default'}
                      variant={selectedBloodTypes.includes(type) ? 'filled' : 'outlined'}
                      icon={<Bloodtype />}
                    />
                  ))}
                </Box>
              </Grid>
              
              <Grid item xs={12} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Ketersediaan</InputLabel>
                  <Select
                    value={filters.availability}
                    label="Ketersediaan"
                    onChange={(e) => setFilters({ ...filters, availability: e.target.value })}
                  >
                    <MenuItem value="all">Semua</MenuItem>
                    <MenuItem value="available">Tersedia</MenuItem>
                    <MenuItem value="critical">Kritis (&lt; 20)</MenuItem>
                    <MenuItem value="unavailable">Habis</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Urutkan Berdasarkan</InputLabel>
                  <Select
                    value={filters.sortBy}
                    label="Urutkan Berdasarkan"
                    onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                  >
                    <MenuItem value="distance">Jarak Terdekat</MenuItem>
                    <MenuItem value="quantity">Stok Terbanyak</MenuItem>
                    <MenuItem value="name">Nama Rumah Sakit</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={3}>
                <Typography gutterBottom>
                  Jarak: {distance} km
                </Typography>
                <Slider
                  value={distance}
                  onChange={(e, val) => setDistance(val)}
                  min={5}
                  max={100}
                  step={5}
                  valueLabelDisplay="auto"
                />
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
              <Button 
                variant="text" 
                onClick={() => {
                  setFilters({
                    city: '',
                    bloodType: [],
                    availability: 'all',
                    hospitalType: 'all',
                    sortBy: 'distance'
                  });
                  setSelectedBloodTypes([]);
                  setDistance(50);
                }}
              >
                Reset Filter
              </Button>
            </Box>
          </Box>
        )}
      </Paper>

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, bgcolor: 'primary.50' }}>
            <Typography variant="body2" color="text.secondary">
              Total Stok Tersedia
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main' }}>
              {getTotalStock()} Kantong
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, bgcolor: 'success.50' }}>
            <Typography variant="body2" color="text.secondary">
              Rumah Sakit dengan Stok
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'success.main' }}>
              {filteredStock.filter(item => item.quantity > 0).length} RS
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, bgcolor: 'info.50' }}>
            <Typography variant="body2" color="text.secondary">
              Lokasi Tersedia
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'info.main' }}>
              {getAvailableLocations()} Kota
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Loading State */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {/* Error State */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Content based on view mode */}
      {!loading && !error && (
        <>
          {viewMode === 'grid' && (
            <Grid container spacing={2}>
              {filteredStock.slice(0, 24).map((item, index) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                  <BloodTypeCard
                    bloodType={item.blood_type}
                    quantity={item.quantity}
                    maxQuantity={100}
                    lastUpdated={item.last_updated}
                    onClick={() => setSelectedHospital(item)}
                  />
                </Grid>
              ))}
            </Grid>
          )}

          {viewMode === 'list' && (
            <BloodStockTable 
              data={filteredStock}
              onRowClick={(row) => setSelectedHospital(row)}
            />
          )}

          {viewMode === 'map' && location && (
            <Paper sx={{ p: 2 }}>
              <MapComponent
                location={location}
                hospitals={filteredStock}
                selectedHospital={selectedHospital}
                onHospitalSelect={setSelectedHospital}
                height={600}
              />
            </Paper>
          )}

          {/* Load More Button */}
          {filteredStock.length > 24 && viewMode === 'grid' && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Button variant="outlined" size="large">
                Muat Lebih Banyak
              </Button>
            </Box>
          )}

          {/* No Results */}
          {filteredStock.length === 0 && (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Bloodtype sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Tidak ada data stok darah
              </Typography>
              <Typography variant="body2" color="text.disabled">
                Coba ubah filter pencarian Anda atau coba lagi nanti
              </Typography>
              <Button 
                variant="contained" 
                sx={{ mt: 2 }}
                onClick={handleRefresh}
              >
                Refresh Data
              </Button>
            </Paper>
          )}
        </>
      )}
    </Container>
  );
};

export default BloodStock;