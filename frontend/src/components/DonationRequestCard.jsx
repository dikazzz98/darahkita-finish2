import React from 'react';
import {
  Bloodtype as BloodtypeIcon,
  LocationOn as LocationIcon,
  AccessTime as TimeIcon,
  Warning as EmergencyIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography
} from '@mui/material';

const DonationRequestCard = ({ request, onRespond, onView }) => {
  const getUrgencyColor = () => {
    switch (request.urgency) {
      case 'emergency': return 'error';
      case 'high': return 'warning';
      case 'medium': return 'info';
      default: return 'success';
    }
  };

  const getUrgencyText = () => {
    switch (request.urgency) {
      case 'emergency': return 'Darurat';
      case 'high': return 'Tinggi';
      case 'medium': return 'Sedang';
      default: return 'Rendah';
    }
  };

  const timeAgo = (date) => {
    const minutes = Math.floor((new Date() - new Date(date)) / 60000);
    if (minutes < 60) return `${minutes} menit lalu`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} jam lalu`;
    const days = Math.floor(hours / 24);
    return `${days} hari lalu`;
  };

  return (
    <Card 
      sx={{ 
        position: 'relative',
        borderLeft: '4px solid',
        borderColor: `${getUrgencyColor()}.main`,
        '&:hover': {
          boxShadow: 3
        }
      }}
    >
      {request.urgency === 'emergency' && (
        <Box
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            animation: 'pulse 1.5s infinite',
            '@keyframes pulse': {
              '0%': { opacity: 1 },
              '50%': { opacity: 0.5 },
              '100%': { opacity: 1 }
            }
          }}
        >
          <EmergencyIcon color="error" />
        </Box>
      )}

      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
            <BloodtypeIcon />
          </Avatar>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Butuh Darah {request.blood_type}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
              <Chip
                size="small"
                icon={<BloodtypeIcon />}
                label={`${request.quantity} Kantong`}
                variant="outlined"
              />
              <Chip
                size="small"
                color={getUrgencyColor()}
                label={getUrgencyText()}
              />
            </Box>
          </Box>
        </Box>

        <Stack spacing={1.5} sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <LocationIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {request.hospital_name || 'Lokasi akan ditentukan'}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <TimeIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {timeAgo(request.created_at)}
            </Typography>
          </Box>
          {request.donor_count && (
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <PersonIcon fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                {request.donor_count} pendonor potensial
              </Typography>
            </Box>
          )}
        </Stack>

        {request.notes && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="body2" color="text.secondary" paragraph>
              {request.notes}
            </Typography>
          </>
        )}

        <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
          <Button 
            variant="contained" 
            fullWidth
            onClick={() => onRespond?.(request)}
            sx={{
              bgcolor: 'primary.main',
              '&:hover': { bgcolor: 'primary.dark' }
            }}
          >
            Saya Bisa Donor
          </Button>
          <Button 
            variant="outlined"
            onClick={() => onView?.(request)}
          >
            Detail
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default DonationRequestCard;