import { styled } from '@mui/material/styles';
import { 
  Paper, 
  Button, 
  Card, 
  Avatar, 
  Chip, 
  TextField,
  Badge
} from '@mui/material';

// ===== CUSTOM STYLED COMPONENTS =====

// Blood Type Avatar
export const BloodTypeAvatar = styled(Avatar)(({ theme, bloodtype }) => {
  const getColor = () => {
    if (bloodtype?.includes('A')) return theme.palette.primary.main;
    if (bloodtype?.includes('B')) return theme.palette.success.main;
    if (bloodtype?.includes('AB')) return theme.palette.warning.main;
    if (bloodtype?.includes('O')) return theme.palette.info.main;
    return theme.palette.grey[500];
  };

  return {
    backgroundColor: getColor(),
    color: 'white',
    fontWeight: 700,
    fontSize: '1.2rem',
    transition: 'all 0.3s ease',
    '&:hover': {
      transform: 'scale(1.1)',
      boxShadow: `0 4px 20px ${getColor()}40`
    }
  };
});

// Status Chip
export const StatusChip = styled(Chip)(({ theme, status }) => {
  const colors = {
    available: {
      bg: theme.palette.success[50],
      color: theme.palette.success.main
    },
    low: {
      bg: theme.palette.warning[50],
      color: theme.palette.warning.main
    },
    critical: {
      bg: theme.palette.error[50],
      color: theme.palette.error.main
    },
    pending: {
      bg: theme.palette.info[50],
      color: theme.palette.info.main
    },
    completed: {
      bg: theme.palette.success[50],
      color: theme.palette.success.main
    },
    cancelled: {
      bg: theme.palette.grey[100],
      color: theme.palette.grey[700]
    }
  };

  const color = colors[status] || colors.pending;

  return {
    backgroundColor: color.bg,
    color: color.color,
    fontWeight: 600,
    '& .MuiChip-icon': {
      color: color.color
    }
  };
});

// Gradient Button
export const GradientButton = styled(Button)(({ theme, gradientColor = 'primary' }) => {
  const gradients = {
    primary: 'linear-gradient(135deg, #c62828 0%, #b71c1c 100%)',
    success: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)',
    warning: 'linear-gradient(135deg, #ed6c02 0%, #e65100 100%)',
    error: 'linear-gradient(135deg, #d32f2f 0%, #b71c1c 100%)',
    info: 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)'
  };

  return {
    background: gradients[gradientColor],
    color: 'white',
    border: 'none',
    transition: 'all 0.3s ease',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
      background: gradients[gradientColor]
    },
    '&:active': {
      transform: 'translateY(0)'
    }
  };
});

// Glass Card
export const GlassCard = styled(Card)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.8)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255, 255, 255, 0.3)',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  '&:hover': {
    background: 'rgba(255, 255, 255, 0.9)',
    boxShadow: '0 12px 48px rgba(0, 0, 0, 0.15)'
  }
}));

// Neon Border Card
export const NeonCard = styled(Card)(({ theme, color = 'primary' }) => {
  const colors = {
    primary: theme.palette.primary.main,
    success: theme.palette.success.main,
    warning: theme.palette.warning.main,
    error: theme.palette.error.main,
    info: theme.palette.info.main
  };

  return {
    position: 'relative',
    overflow: 'visible',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: -2,
      left: -2,
      right: -2,
      bottom: -2,
      background: `linear-gradient(45deg, ${colors[color]}, transparent)`,
      borderRadius: 'inherit',
      zIndex: -1,
      animation: 'rotate 3s linear infinite'
    }
  };
});

// Pulse Badge
export const PulseBadge = styled(Badge)(({ theme, pulseColor = 'error' }) => ({
  '& .MuiBadge-badge': {
    animation: 'pulse 1.5s infinite',
    backgroundColor: theme.palette[pulseColor].main,
    color: 'white'
  }
}));

// Rhesus Negatif Badge
export const RhesusNegatifBadge = styled(Chip)(({ theme }) => ({
  background: 'linear-gradient(135deg, #d32f2f 0%, #b71c1c 100%)',
  color: 'white',
  fontWeight: 700,
  animation: 'pulse 2s infinite',
  '& .MuiChip-icon': {
    color: 'white'
  }
}));

// Emergency Button
export const EmergencyButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(135deg, #d32f2f 0%, #b71c1c 100%)',
  color: 'white',
  fontWeight: 700,
  fontSize: '1.2rem',
  padding: '16px 32px',
  animation: 'pulse 1.5s infinite',
  '&:hover': {
    background: 'linear-gradient(135deg, #b71c1c 0%, #d32f2f 100%)',
    transform: 'scale(1.05)',
    boxShadow: '0 8px 30px rgba(198, 40, 40, 0.4)'
  }
}));

// Search Input
export const SearchInput = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 30,
    backgroundColor: 'white',
    transition: 'all 0.3s ease',
    '&:hover': {
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
    },
    '&.Mui-focused': {
      boxShadow: '0 4px 20px rgba(198, 40, 40, 0.2)',
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.primary.main,
        borderWidth: 2
      }
    }
  }
}));

// Donor Card
export const DonorCard = styled(Card)(({ theme }) => ({
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.success.main})`
  },
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
    '& .donor-avatar': {
      transform: 'scale(1.1)'
    }
  }
}));

// Blood Stock Card
export const BloodStockCard = styled(Card)(({ theme, stockLevel }) => {
  const colors = {
    high: theme.palette.success.main,
    medium: theme.palette.warning.main,
    low: theme.palette.error.main
  };

  const color = stockLevel === 'high' ? colors.high : 
                stockLevel === 'medium' ? colors.medium : colors.low;

  return {
    borderLeft: `4px solid ${color}`,
    transition: 'all 0.3s ease',
    '&:hover': {
      borderLeftWidth: 8,
      boxShadow: `0 8px 30px ${color}20`
    }
  };
});

// Timeline Item
export const TimelineItem = styled('div')(({ theme, active }) => ({
  position: 'relative',
  paddingLeft: 30,
  paddingBottom: 30,
  '&::before': {
    content: '""',
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 2,
    background: active ? theme.palette.primary.main : theme.palette.grey[300]
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    left: -6,
    top: 0,
    width: 14,
    height: 14,
    borderRadius: '50%',
    background: active ? theme.palette.primary.main : theme.palette.grey[300],
    border: `2px solid ${theme.palette.background.paper}`,
    boxShadow: active ? `0 0 0 3px ${theme.palette.primary.main}20` : 'none'
  }
}));

// Statistic Card
export const StatisticCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  textAlign: 'center',
  position: 'relative',
  overflow: 'hidden',
  '& .stat-icon': {
    width: 60,
    height: 60,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 16px',
    background: theme.palette.primary[50],
    color: theme.palette.primary.main,
    transition: 'all 0.3s ease'
  },
  '&:hover .stat-icon': {
    transform: 'rotate(360deg) scale(1.1)',
    background: theme.palette.primary.main,
    color: 'white'
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: -50,
    right: -50,
    width: 100,
    height: 100,
    borderRadius: '50%',
    background: theme.palette.primary[50],
    opacity: 0.5,
    transition: 'all 0.3s ease'
  },
  '&:hover::before': {
    transform: 'scale(2)',
    opacity: 0.1
  }
}));

// Notification Item
export const NotificationItem = styled('div')(({ theme, unread }) => ({
  padding: theme.spacing(2),
  backgroundColor: unread ? theme.palette.primary[50] : 'transparent',
  borderLeft: unread ? `4px solid ${theme.palette.primary.main}` : 'none',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  '&:hover': {
    backgroundColor: unread ? theme.palette.primary[100] : theme.palette.grey[50]
  }
}));

// Map Marker
export const MapMarker = styled('div')(({ theme, type }) => ({
  width: type === 'user' ? 20 : 40,
  height: type === 'user' ? 20 : 40,
  borderRadius: '50%',
  backgroundColor: type === 'user' ? theme.palette.primary.main : 
                  type === 'hospital' ? theme.palette.success.main : 
                  theme.palette.warning.main,
  border: `3px solid white`,
  boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  animation: type === 'user' ? 'pulse 2s infinite' : 'none',
  '&:hover': {
    transform: 'scale(1.2)',
    boxShadow: `0 4px 20px ${theme.palette.primary.main}80`
  }
}));

// Progress Bar
export const ProgressBar = styled('div')(({ theme, value, color = 'primary' }) => ({
  width: '100%',
  height: 8,
  backgroundColor: theme.palette.grey[200],
  borderRadius: 4,
  overflow: 'hidden',
  position: 'relative',
  '&::after': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    width: `${value}%`,
    backgroundColor: theme.palette[color].main,
    borderRadius: 4,
    transition: 'width 0.3s ease'
  }
}));

// Blood Drop Icon
export const BloodDropIcon = styled('div')(({ theme, size = 40 }) => ({
  width: size,
  height: size,
  backgroundColor: theme.palette.primary.main,
  borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
  transform: 'rotate(45deg)',
  position: 'relative',
  animation: 'float 3s ease-in-out infinite',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: -size * 0.2,
    left: size * 0.3,
    width: size * 0.4,
    height: size * 0.4,
    backgroundColor: 'inherit',
    borderRadius: '50%'
  }
}));

// Heartbeat Line
export const HeartbeatLine = styled('div')(({ theme }) => ({
  width: '100%',
  height: 2,
  background: `linear-gradient(90deg, 
    transparent 0%, 
    ${theme.palette.primary.main} 20%, 
    ${theme.palette.primary.main} 30%, 
    transparent 40%,
    transparent 60%,
    ${theme.palette.primary.main} 70%,
    ${theme.palette.primary.main} 80%,
    transparent 100%
  )`,
  backgroundSize: '200% 100%',
  animation: 'move 2s linear infinite',
  '@keyframes move': {
    '0%': { backgroundPosition: '100% 0' },
    '100%': { backgroundPosition: '-100% 0' }
  }
}));

// Floating Action Button
export const FloatingActionButton = styled(Button)(({ theme }) => ({
  position: 'fixed',
  bottom: 20,
  right: 20,
  zIndex: 1000,
  width: 60,
  height: 60,
  borderRadius: '50%',
  minWidth: 'auto',
  padding: 0,
  boxShadow: '0 4px 20px rgba(198, 40, 40, 0.3)',
  animation: 'float 3s ease-in-out infinite',
  '&:hover': {
    transform: 'scale(1.1)',
    boxShadow: '0 8px 30px rgba(198, 40, 40, 0.4)'
  }
}));

// Ripple Button
export const RippleButton = styled(Button)(({ theme }) => ({
  position: 'relative',
  overflow: 'hidden',
  '&::after': {
    content: '""',
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 0,
    height: 0,
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.5)',
    transform: 'translate(-50%, -50%)',
    transition: 'width 0.3s, height 0.3s'
  },
  '&:active::after': {
    width: 200,
    height: 200
  }
}));