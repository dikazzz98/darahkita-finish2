import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Button,
  IconButton,
  Stack,
  Divider,
  Rating,
  Tooltip
} from '@mui/material';
import {
  LocationOn as LocationIcon,
  Phone as PhoneIcon,
  AccessTime as TimeIcon,
  Bloodtype as BloodIcon,
  Directions as DirectionsIcon,
  Star as StarIcon,
  LocalHospital as HospitalIcon,
  Emergency as EmergencyIcon
} from '@mui/icons-material';

const HospitalCard = ({ hospital, onSelect, onDirections, showDistance = true }) => {
  const getAvailabilityColor = (stock) => {
    if (!stock || stock === 0) return 'error';
    if (stock < 20) return 'warning';
    return 'success';
  };

  return (
    <Card 
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 4
        },
        position: 'relative'
      }}
    >
      {hospital.has_emergency && (
        <Box
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            zIndex: 1
          }}
        >
          <Tooltip title="IGD 24 Jam">
            <EmergencyIcon color="error" />
          </Tooltip>
        </Box>
      )}

      <CardContent sx={{ flexGrow: 1 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <HospitalIcon sx={{ color: 'primary.main', fontSize: 32 }} />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
              {hospital.name}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Rating 
                value={hospital.rating || 4} 
                readOnly 
                size="small" 
                precision={0.5}
                emptyIcon={<StarIcon style={{ opacity: 0.3 }} />}
              />
              <Typography variant="caption" color="text.secondary">
                ({hospital.reviews || 0})
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Address */}
        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
          <LocationIcon color="action" sx={{ fontSize: 20, mt: 0.3 }} />
          <Typography variant="body2" color="text.secondary">
            {hospital.address}
          </Typography>
        </Box>

        {/* Distance & Contact */}
        <Stack spacing={1} sx={{ mb: 2 }}>
          {showDistance && hospital.distance && (
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <DirectionsIcon fontSize="small" color="action" />
              <Typography variant="body2">
                <strong>{Math.round(hospital.distance)} km</strong> dari lokasi Anda
              </Typography>
            </Box>
          )}
          
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <PhoneIcon fontSize="small" color="action" />
            <Typography variant="body2">
              {hospital.phone || hospital.emergency_phone || 'Tidak tersedia'}
            </Typography>
          </Box>

          {hospital.operating_hours && (
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <TimeIcon fontSize="small" color="action" />
              <Typography variant="body2">
                {hospital.operating_hours}
              </Typography>
            </Box>
          )}
        </Stack>

        {/* Blood Stock */}
        {hospital.blood_stock && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" gutterBottom>
              Stok Darah Tersedia:
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
              {Object.entries(hospital.blood_stock).map(([type, quantity]) => (
                <Tooltip key={type} title={`${quantity} kantong`}>
                  <Chip
                    icon={<BloodIcon />}
                    label={type}
                    size="small"
                    color={getAvailabilityColor(quantity)}
                    variant={quantity > 0 ? 'filled' : 'outlined'}
                  />
                </Tooltip>
              ))}
            </Box>
          </>
        )}
      </CardContent>

      {/* Actions */}
      <Box sx={{ p: 2, pt: 0, display: 'flex', gap: 1 }}>
        <Button
          variant="contained"
          fullWidth
          onClick={() => onSelect?.(hospital)}
          sx={{
            bgcolor: 'primary.main',
            '&:hover': { bgcolor: 'primary.dark' }
          }}
        >
          Pilih
        </Button>
        <Button
          variant="outlined"
          onClick={() => onDirections?.(hospital)}
          startIcon={<DirectionsIcon />}
        >
          Rute
        </Button>
      </Box>
    </Card>
  );
};

export default HospitalCard;