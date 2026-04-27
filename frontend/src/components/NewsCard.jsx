import React from 'react';
import {
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  Visibility as ViewsIcon,
  Share as ShareIcon
} from '@mui/icons-material';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  IconButton,
  Typography
} from '@mui/material';

const NewsCard = ({ news, variant = 'vertical' }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  if (variant === 'horizontal') {
    return (
      <Card sx={{ display: 'flex', height: '100%' }}>
        <CardMedia
          component="img"
          sx={{ width: 200, objectFit: 'cover' }}
          image={news.image_url || 'https://via.placeholder.com/200x150?text=Berita+PMI'}
          alt={news.title}
        />
        <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <CardContent sx={{ flex: '1 0 auto' }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              {news.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              {news.summary || news.content.substring(0, 100)}...
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <CalendarIcon fontSize="small" color="action" />
                <Typography variant="caption" color="text.secondary">
                  {formatDate(news.published_at)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <PersonIcon fontSize="small" color="action" />
                <Typography variant="caption" color="text.secondary">
                  {news.author_name || 'Admin PMI'}
                </Typography>
              </Box>
            </Box>
          </CardContent>
          <CardActions>
            <Button size="small" color="primary">
              Baca Selengkapnya
            </Button>
          </CardActions>
        </Box>
      </Card>
    );
  }

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardMedia
        component="img"
        height="200"
        image={news.image_url || 'https://via.placeholder.com/400x200?text=Berita+PMI'}
        alt={news.title}
        sx={{ objectFit: 'cover' }}
      />
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ mb: 2 }}>
          {news.category && (
            <Chip 
              label={news.category} 
              size="small" 
              color="primary" 
              variant="outlined"
              sx={{ mb: 1 }}
            />
          )}
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            {news.title}
          </Typography>
        </Box>
        
        <Typography variant="body2" color="text.secondary" paragraph>
          {news.summary || news.content.substring(0, 150)}...
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar sx={{ width: 24, height: 24, bgcolor: 'primary.main', fontSize: '0.8rem' }}>
              {news.author_name?.charAt(0) || 'P'}
            </Avatar>
            <Typography variant="caption" color="text.secondary">
              {news.author_name || 'PMI'}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <ViewsIcon fontSize="small" color="action" sx={{ fontSize: 16 }} />
              <Typography variant="caption" color="text.secondary">
                {news.views || 0}
              </Typography>
            </Box>
            <IconButton size="small">
              <ShareIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </CardContent>
      <CardActions>
        <Button size="small" color="primary">
          Baca Selengkapnya
        </Button>
      </CardActions>
    </Card>
  );
};

export default NewsCard;