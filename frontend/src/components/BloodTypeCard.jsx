import React from 'react';
import {
  Bloodtype as BloodtypeIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import {
  Card,
  CardContent,
  Box,
  Typography,
  Tooltip,
  Chip,
  LinearProgress
} from '@mui/material';

const BloodTypeCard = ({ 
  bloodType, 
  quantity, 
  maxQuantity = 100,
  lastUpdated,
  onClick,
  selected = false
}) => {
  const getStockLevel = () => {
    const percentage = (quantity / maxQuantity) * 100;
    if (percentage >= 70) return { level: 'Aman', color: 'success', icon: <CheckCircleIcon /> };
    if (percentage >= 30) return { level: 'Sedang', color: 'warning', icon: <WarningIcon /> };
    return { level: 'Kritis', color: 'error', icon: <WarningIcon /> };
  };

  const stockInfo = getStockLevel();

  return (
    <Card 
      onClick={onClick}
      sx={{
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.3s',
        border: selected ? '2px solid' : 'none',
        borderColor: 'primary.main',
        '&:hover': onClick ? {
          transform: 'translateY(-4px)',
          boxShadow: 4
        } : {}
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <BloodtypeIcon sx={{ color: 'primary.main', fontSize: 32 }} />
            <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>
              {bloodType}
            </Typography>
          </Box>
          <Tooltip title={`Stok ${stockInfo.level}`}>
            <Chip
              icon={stockInfo.icon}
              label={stockInfo.level}
              size="small"
              color={stockInfo.color}
              variant="outlined"
            />
          </Tooltip>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="h4" align="center" sx={{ fontWeight: 600, mb: 1 }}>
            {quantity}
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center">
            Kantong Tersedia
          </Typography>
        </Box>

        <LinearProgress
          variant="determinate"
          value={(quantity / maxQuantity) * 100}
          color={stockInfo.color}
          sx={{
            height: 8,
            borderRadius: 4,
            mb: 1
          }}
        />

        {lastUpdated && (
          <Typography variant="caption" color="text.disabled" sx={{ display: 'block', textAlign: 'right' }}>
            Update: {new Date(lastUpdated).toLocaleTimeString('id-ID')}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default BloodTypeCard;