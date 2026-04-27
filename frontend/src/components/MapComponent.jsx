import React, { useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  MyLocation as MyLocationIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  LocalHospital as HospitalIcon
} from '@mui/icons-material';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Leaflet with webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const MapComponent = ({ 
  location, 
  hospitals = [], 
  selectedHospital = null,
  onHospitalSelect,
  height = '400px',
  showControls = true
}) => {
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const markersRef = useRef([]);
  const userMarkerRef = useRef(null);

  // Custom icons
  const userIcon = L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: #c62828; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 10px rgba(0,0,0,0.3);"></div>`,
    iconSize: [26, 26],
    popupAnchor: [0, -13]
  });

  const hospitalIcon = (hasStock) => L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: ${hasStock ? '#2e7d32' : '#757575'}; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 2px 10px rgba(0,0,0,0.2);">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
        <path d="M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z"/>
      </svg>
    </div>`,
    iconSize: [40, 40],
    popupAnchor: [0, -20]
  });

  const selectedHospitalIcon = L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: #c62828; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 15px rgba(198,40,40,0.4); animation: pulse 1.5s infinite;">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
        <path d="M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z"/>
      </svg>
    </div>`,
    iconSize: [50, 50],
    popupAnchor: [0, -25]
  });

  useEffect(() => {
    if (!mapRef.current) return;

    // Initialize map
    leafletMap.current = L.map(mapRef.current).setView(
      location ? [location.lat, location.lng] : [-6.2088, 106.8456], 
      13
    );

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(leafletMap.current);

    // Add scale control
    L.control.scale({ imperial: false, metric: true }).addTo(leafletMap.current);

    return () => {
      leafletMap.current?.remove();
    };
  }, []);

  useEffect(() => {
    if (!leafletMap.current || !location) return;

    // Clear existing user marker
    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
    }

    // Add user location marker
    userMarkerRef.current = L.marker([location.lat, location.lng], { 
      icon: userIcon,
      zIndexOffset: 1000
    })
      .addTo(leafletMap.current)
      .bindPopup('Lokasi Anda')
      .openPopup();

    // Center map on user location
    leafletMap.current.setView([location.lat, location.lng], 14);
  }, [location]);

  useEffect(() => {
    if (!leafletMap.current) return;

    // Clear existing hospital markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Add hospital markers
    hospitals.forEach((hospital) => {
      if (!hospital.latitude || !hospital.longitude) return;

      const marker = L.marker(
        [hospital.latitude, hospital.longitude], 
        { 
          icon: selectedHospital?.id === hospital.id 
            ? selectedHospitalIcon 
            : hospitalIcon(hospital.quantity > 0)
        }
      )
        .addTo(leafletMap.current)
        .bindPopup(`
          <div style="min-width: 200px; padding: 8px;">
            <h3 style="margin: 0 0 8px 0; color: #c62828;">${hospital.name}</h3>
            <p style="margin: 4px 0; font-size: 13px;">
              <strong>Alamat:</strong><br>${hospital.address}
            </p>
            <p style="margin: 4px 0; font-size: 13px;">
              <strong>Stok ${hospital.blood_type || ''}:</strong> 
              <span style="color: ${hospital.quantity > 0 ? '#2e7d32' : '#c62828'}; font-weight: bold;">
                ${hospital.quantity || 0} kantong
              </span>
            </p>
            <p style="margin: 4px 0; font-size: 13px;">
              <strong>Jarak:</strong> ${Math.round(hospital.distance)} km
            </p>
            <p style="margin: 4px 0; font-size: 13px;">
              <strong>Telp:</strong> ${hospital.phone || 'Tidak tersedia'}
            </p>
            ${hospital.quantity > 0 ? 
              '<button style="background: #c62828; color: white; border: none; padding: 6px 12px; border-radius: 4px; margin-top: 8px; cursor: pointer;" onclick="selectHospital(' + hospital.id + ')">Pilih Rumah Sakit</button>' : 
              '<p style="color: #c62828; font-size: 12px; margin-top: 8px;">⛔ Stok tidak tersedia</p>'
            }
          </div>
        `);

      marker.on('click', () => {
        if (onHospitalSelect) {
          onHospitalSelect(hospital);
        }
      });

      markersRef.current.push(marker);
    });

    // If there are hospitals, fit bounds to show all markers
    if (hospitals.length > 0 && location) {
      const bounds = L.latLngBounds([[location.lat, location.lng]]);
      hospitals.forEach(h => {
        if (h.latitude && h.longitude) {
          bounds.extend([h.latitude, h.longitude]);
        }
      });
      leafletMap.current.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [hospitals, selectedHospital]);

  const handleZoomIn = () => {
    leafletMap.current?.zoomIn();
  };

  const handleZoomOut = () => {
    leafletMap.current?.zoomOut();
  };

  const handleMyLocation = () => {
    if (location && leafletMap.current) {
      leafletMap.current.setView([location.lat, location.lng], 15);
    }
  };

  return (
    <Paper 
      elevation={2} 
      sx={{ 
        position: 'relative',
        height: height,
        width: '100%',
        overflow: 'hidden',
        borderRadius: 2
      }}
    >
      {/* Map Container */}
      <div 
        ref={mapRef} 
        style={{ 
          height: '100%', 
          width: '100%',
          backgroundColor: '#f5f5f5'
        }} 
      />

      {/* Map Controls */}
      {showControls && (
        <Box
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            gap: 1
          }}
        >
          <Tooltip title="Perbesar" placement="left">
            <IconButton
              onClick={handleZoomIn}
              sx={{
                bgcolor: 'white',
                boxShadow: 2,
                '&:hover': { bgcolor: 'grey.100' }
              }}
            >
              <ZoomInIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Perkecil" placement="left">
            <IconButton
              onClick={handleZoomOut}
              sx={{
                bgcolor: 'white',
                boxShadow: 2,
                '&:hover': { bgcolor: 'grey.100' }
              }}
            >
              <ZoomOutIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Lokasi Saya" placement="left">
            <IconButton
              onClick={handleMyLocation}
              sx={{
                bgcolor: 'white',
                boxShadow: 2,
                '&:hover': { bgcolor: 'grey.100' }
              }}
            >
              <MyLocationIcon />
            </IconButton>
          </Tooltip>
        </Box>
      )}

      {/* Map Legend */}
      <Paper
        sx={{
          position: 'absolute',
          bottom: 16,
          left: 16,
          zIndex: 1000,
          p: 1.5,
          bgcolor: 'rgba(255,255,255,0.95)',
          borderRadius: 2,
          boxShadow: 2
        }}
      >
        <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 1 }}>
          Keterangan:
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box sx={{ width: 12, height: 12, bgcolor: '#c62828', borderRadius: '50%' }} />
            <Typography variant="caption">Lokasi Anda</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <HospitalIcon sx={{ fontSize: 16, color: '#2e7d32' }} />
            <Typography variant="caption">RS dengan Stok</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <HospitalIcon sx={{ fontSize: 16, color: '#757575' }} />
            <Typography variant="caption">RS tanpa Stok</Typography>
          </Box>
        </Box>
      </Paper>

      {/* Selected Hospital Info */}
      {selectedHospital && (
        <Paper
          sx={{
            position: 'absolute',
            top: 16,
            left: 16,
            zIndex: 1000,
            p: 2,
            maxWidth: 300,
            bgcolor: 'white',
            borderRadius: 2,
            boxShadow: 3,
            borderLeft: '4px solid',
            borderColor: 'primary.main'
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
            {selectedHospital.name}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            {selectedHospital.address}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <Typography variant="caption" sx={{ bgcolor: 'primary.50', px: 1, py: 0.5, borderRadius: 1 }}>
              📍 {Math.round(selectedHospital.distance)} km
            </Typography>
            <Typography variant="caption" sx={{ bgcolor: selectedHospital.quantity > 0 ? 'success.50' : 'error.50', px: 1, py: 0.5, borderRadius: 1 }}>
              {selectedHospital.quantity > 0 ? `✅ Stok: ${selectedHospital.quantity}` : '⛔ Stok Habis'}
            </Typography>
          </Box>
        </Paper>
      )}
    </Paper>
  );
};

export default MapComponent;