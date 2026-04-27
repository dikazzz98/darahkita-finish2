import React, { useState, useEffect } from 'react';
import {
  Close as CloseIcon,
  ErrorOutline as EmergencyIcon,
  Bloodtype as BloodIcon,
  LocationOn as LocationIcon,
  Phone as PhoneIcon
} from '@mui/icons-material';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Chip,
  Collapse,
  IconButton,
  Typography
} from '@mui/material';

const EmergencyAlert = ({ emergency, onClose, onRespond }) => {
  const [open, setOpen] = useState(true);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds

  useEffect(() => {
    if (!emergency) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [emergency]);

  if (!emergency) return null;

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleClose = () => {
    setOpen(false);
    onClose?.();
  };

  const handleRespond = () => {
    onRespond?.(emergency);
  };

  return (
    <Collapse in={open}>
      <Alert
        severity="error"
        icon={<EmergencyIcon />}
        action={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              label={formatTime(timeLeft)}
              size="small"
              color="error"
              sx={{ 
                fontWeight: 600,
                animation: timeLeft < 60 ? 'pulse 1s infinite' : 'none',
                '@keyframes pulse': {
                  '0%': { opacity: 1 },
                  '50%': { opacity: 0.5 },
                  '100%': { opacity: 1 }
                }
              }}
            />
            <IconButton
              color="inherit"
              size="small"
              onClick={handleClose}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        }
        sx={{
          position: 'fixed',
          top: 20,
          right: 20,
          zIndex: 9999,
          width: 400,
          maxWidth: '90%',
          boxShadow: 4,
          border: '2px solid',
          borderColor: 'error.main',
          animation: 'slideIn 0.5s ease-out',
          '@keyframes slideIn': {
            '0%': {
              transform: 'translateX(100%)',
              opacity: 0
            },
            '100%': {
              transform: 'translateX(0)',
              opacity: 1
            }
          }
        }}
      >
        <AlertTitle sx={{ fontSize: '1.1rem', fontWeight: 700, mb: 1 }}>
          🚨 DARURAT! DARAH DIBUTUHKAN SEGERA
        </AlertTitle>
        
        <Box sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Box sx={{ 
              bgcolor: 'error.main', 
              color: 'white', 
              p: 2, 
              borderRadius: 2,
              textAlign: 'center',
              minWidth: 80
            }}>
              <BloodIcon sx={{ fontSize: 30 }} />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {emergency.blood_type}
              </Typography>
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {emergency.patient_name || 'Pasien'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Membutuhkan {emergency.quantity || 1} kantong darah
              </Typography>
            </Box>
          </Box>

          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
              <LocationIcon fontSize="small" color="action" />
              <Typography variant="body2">
                <strong>Lokasi:</strong> {emergency.location || 'RSUD Kota Makassar'}
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <PhoneIcon fontSize="small" color="action" />
              <Typography variant="body2">
                <strong>Kontak:</strong> {emergency.contact || '021-7992325'}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="contained"
              color="error"
              fullWidth
              size="large"
              onClick={handleRespond}
              sx={{
                animation: timeLeft < 60 ? 'pulse 1s infinite' : 'none',
                '@keyframes pulse': {
                  '0%': { transform: 'scale(1)' },
                  '50%': { transform: 'scale(1.02)' },
                  '100%': { transform: 'scale(1)' }
                }
              }}
            >
              Saya Bisa Donor!
            </Button>
            <Button
              variant="outlined"
              color="error"
              onClick={handleClose}
            >
              Nanti
            </Button>
          </Box>

          <Typography 
            variant="caption" 
            color="text.secondary" 
            sx={{ display: 'block', textAlign: 'center', mt: 2 }}
          >
            Permintaan ini akan kadaluarsa dalam {formatTime(timeLeft)}
          </Typography>
        </Box>
      </Alert>
    </Collapse>
  );
};

export default EmergencyAlert;