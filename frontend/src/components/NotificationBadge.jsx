import React, { useState } from 'react';
import {
  IconButton,
  Badge,
  Menu,
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Button,
  Avatar,
  Chip
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Bloodtype as BloodIcon,
  Favorite as FavoriteIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';

const NotificationBadge = ({ count = 3, notifications = [] }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [unreadCount, setUnreadCount] = useState(count);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMarkAsRead = () => {
    setUnreadCount(0);
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'request':
        return <BloodIcon color="error" />;
      case 'match':
        return <CheckIcon color="success" />;
      case 'reminder':
        return <ScheduleIcon color="info" />;
      case 'emergency':
        return <WarningIcon color="warning" />;
      default:
        return <InfoIcon color="action" />;
    }
  };

  const getTimeAgo = (timestamp) => {
    const minutes = Math.floor((new Date() - new Date(timestamp)) / 60000);
    if (minutes < 60) return `${minutes} menit lalu`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)} jam lalu`;
    return `${Math.floor(minutes / 1440)} hari lalu`;
  };

  const sampleNotifications = [
    {
      id: 1,
      type: 'emergency',
      title: 'Darah Dibutuhkan Segera',
      message: 'Pasien di RSUD Kota membutuhkan darah A+',
      time: new Date(),
      read: false
    },
    {
      id: 2,
      type: 'match',
      title: 'Donor Ditemukan',
      message: 'Seseorang bersedia mendonorkan darah untuk permintaan Anda',
      time: new Date(Date.now() - 3600000),
      read: false
    },
    {
      id: 3,
      type: 'reminder',
      title: 'Jadwal Donor',
      message: 'Besok adalah jadwal donor rutin Anda',
      time: new Date(Date.now() - 86400000),
      read: true
    }
  ];

  const displayNotifications = notifications.length > 0 ? notifications : sampleNotifications;

  return (
    <>
      <IconButton
        onClick={handleClick}
        sx={{
          color: 'text.secondary',
          '&:hover': { color: 'primary.main' }
        }}
      >
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          elevation: 3,
          sx: {
            width: 360,
            maxHeight: 480,
            borderRadius: 2,
            mt: 1.5
          }
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Notifikasi
          </Typography>
          {unreadCount > 0 && (
            <Button size="small" onClick={handleMarkAsRead}>
              Tandai Dibaca
            </Button>
          )}
        </Box>

        <Divider />

        <List sx={{ p: 0 }}>
          {displayNotifications.map((notification) => (
            <ListItem
              key={notification.id}
              button
              sx={{
                py: 2,
                bgcolor: notification.read ? 'transparent' : 'primary.50',
                '&:hover': {
                  bgcolor: notification.read ? 'action.hover' : 'primary.100'
                }
              }}
            >
              <ListItemIcon>
                <Avatar sx={{ bgcolor: notification.read ? 'grey.300' : 'primary.100' }}>
                  {getNotificationIcon(notification.type)}
                </Avatar>
              </ListItemIcon>
              <ListItemText
                primary={
                  <Typography variant="subtitle2" sx={{ fontWeight: notification.read ? 400 : 600 }}>
                    {notification.title}
                  </Typography>
                }
                secondary={
                  <>
                    <Typography variant="caption" color="text.secondary" display="block">
                      {notification.message}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                      <Typography variant="caption" color="text.disabled">
                        {getTimeAgo(notification.time)}
                      </Typography>
                      {!notification.read && (
                        <Chip
                          label="Baru"
                          size="small"
                          color="primary"
                          sx={{ height: 20, fontSize: '0.6rem' }}
                        />
                      )}
                    </Box>
                  </>
                }
              />
            </ListItem>
          ))}
        </List>

        <Divider />
        
        <Box sx={{ p: 1 }}>
          <Button fullWidth size="small">
            Lihat Semua Notifikasi
          </Button>
        </Box>
      </Menu>
    </>
  );
};

export default NotificationBadge;