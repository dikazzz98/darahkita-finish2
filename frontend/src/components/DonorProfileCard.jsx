import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Avatar,
  Chip,
  Button,
  LinearProgress,
  Stack,
  Divider,
  Tooltip
} from '@mui/material';
import {
  Bloodtype as BloodIcon,
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon,
  Favorite as FavoriteIcon,
  Verified as VerifiedIcon,
  LocalHospital as HospitalIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const BloodTypeAvatar = styled(Avatar)(({ theme, bloodtype }) => ({
  bgcolor: theme.palette.primary.main,
  width: 70,
  height: 70,
  fontSize: '1.8rem',
  fontWeight: 700,
  border: `3px solid ${theme.palette.primary.main}`,
  boxShadow: '0 4px 14px rgba(198,40,40,0.3)',
  animation: bloodtype?.includes('-') ? 'pulse 2s infinite' : 'none',
  '@keyframes pulse': {
    '0%': { boxShadow: '0 4px 14px rgba(198,40,40,0.3)' },
    '50%': { boxShadow: '0 4px 20px rgba(198,40,40,0.6)' },
    '100%': { boxShadow: '0 4px 14px rgba(198,40,40,0.3)' }
  }
}));

const DonorProfileCard = ({ donor, onContact, onView, variant = 'vertical' }) => {
  const getLastDonationText = () => {
    if (!donor.last_donation_date) return 'Belum pernah donor';
    
    const days = Math.floor((new Date() - new Date(donor.last_donation_date)) / (1000 * 60 * 60 * 24));
    if (days < 90) return `${days} hari yang lalu`;
    return `${Math.floor(days / 30)} bulan yang lalu`;
  };

  const canDonate = () => {
    if (!donor.last_donation_date) return true;
    const days = Math.floor((new Date() - new Date(donor.last_donation_date)) / (1000 * 60 * 60 * 24));
    return days >= 90;
  };

  if (variant === 'horizontal') {
    return (
      <Card sx={{ display: 'flex', height: '100%' }}>
        <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', bgcolor: 'grey.50' }}>
          <BloodTypeAvatar bloodtype={donor.blood_type}>
            {donor.blood_type}
          </BloodTypeAvatar>
          {donor.rhesus === 'negatif' && (
            <Chip
              label="Rhesus Negatif"
              size="small"
              color="warning"
              sx={{ mt: 1, fontSize: '0.6rem' }}
            />
          )}
        </Box>
        
        <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {donor.full_name}
            </Typography>
            {donor.is_verified && (
              <Tooltip title="Terverifikasi">
                <VerifiedIcon color="primary" />
              </Tooltip>
            )}
          </Box>

          <Stack spacing={1} sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <LocationIcon fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                {donor.city}, {donor.province}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <FavoriteIcon fontSize="small" color="error" />
              <Typography variant="body2">
                <strong>{donor.total_donations || 0}</strong> kali donor
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <ScheduleIcon fontSize="small" color="action" />
              <Typography variant="body2" color={canDonate() ? 'success.main' : 'text.secondary'}>
                {getLastDonationText()}
              </Typography>
            </Box>
          </Stack>

          <Box sx={{ display: 'flex', gap: 1, mt: 'auto' }}>
            <Button
              variant="contained"
              size="small"
              fullWidth
              onClick={() => onContact?.(donor)}
              disabled={!canDonate()}
            >
              Hubungi
            </Button>
            <Button
              variant="outlined"
              size="small"
              onClick={() => onView?.(donor)}
            >
              Profil
            </Button>
          </Box>
        </Box>
      </Card>
    );
  }

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 2 }}>
          <BloodTypeAvatar bloodtype={donor.blood_type} sx={{ mb: 1 }}>
            {donor.blood_type}
          </BloodTypeAvatar>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {donor.full_name}
            </Typography>
            {donor.is_verified && (
              <VerifiedIcon color="primary" fontSize="small" />
            )}
          </Box>

          {donor.rhesus === 'negatif' && (
            <Chip
              label="Rhesus Negatif"
              size="small"
              color="warning"
              sx={{ mt: 1 }}
            />
          )}
        </Box>

        <Divider sx={{ my: 2 }} />

        <Stack spacing={2}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <LocationIcon color="action" fontSize="small" />
            <Typography variant="body2" color="text.secondary">
              {donor.city}, {donor.province}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <HospitalIcon color="action" fontSize="small" />
            <Typography variant="body2" color="text.secondary">
              {donor.preferred_hospital || 'Belum ada preferensi'}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <CalendarIcon color="action" fontSize="small" />
            <Typography variant="body2" color="text.secondary">
              Terdaftar: {new Date(donor.created_at).toLocaleDateString('id-ID')}
            </Typography>
          </Box>
        </Stack>

        <Box sx={{ mt: 3 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Riwayat Donor
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FavoriteIcon color="error" fontSize="small" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {donor.total_donations || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              kali donor
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={((donor.total_donations || 0) / 50) * 100}
            sx={{ mt: 1, height: 6, borderRadius: 3 }}
          />
          <Typography variant="caption" color="text.secondary">
            Target: 50 donor
          </Typography>
        </Box>

        <Box sx={{ mt: 3 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Status Donor
          </Typography>
          <Chip
            label={canDonate() ? 'Siap Donor' : 'Masa Tunggu'}
            color={canDonate() ? 'success' : 'default'}
            size="small"
          />
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            Donor terakhir: {getLastDonationText()}
          </Typography>
        </Box>
      </CardContent>

      <Box sx={{ p: 2, pt: 0 }}>
        <Button
          variant="contained"
          fullWidth
          onClick={() => onContact?.(donor)}
          disabled={!canDonate()}
          sx={{
            bgcolor: 'primary.main',
            '&:hover': { bgcolor: 'primary.dark' }
          }}
        >
          Hubungi Donor
        </Button>
      </Box>
    </Card>
  );
};

export default DonorProfileCard;