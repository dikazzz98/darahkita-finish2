import React, { useState } from 'react';
import {
  Paper,
  InputBase,
  IconButton,
  Box,
  Popper,
  Paper as MenuPaper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Typography,
  Chip,
  Divider,
  Fade
} from '@mui/material';
import {
  Search as SearchIcon,
  LocationOn as LocationIcon,
  Bloodtype as BloodIcon,
  History as HistoryIcon,
  Clear as ClearIcon,
  TrendingUp as TrendingIcon
} from '@mui/icons-material';

const SearchBar = ({ 
  onSearch, 
  placeholder = 'Cari kota, rumah sakit, atau golongan darah...',
  suggestions = [],
  recentSearches = [],
  popularSearches = []
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [open, setOpen] = useState(false);

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchTerm(value);
    setAnchorEl(event.currentTarget);
    setOpen(value.length > 0);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    if (searchTerm.trim()) {
      onSearch(searchTerm);
      setOpen(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchTerm(suggestion);
    onSearch(suggestion);
    setOpen(false);
  };

  const handleClear = () => {
    setSearchTerm('');
    setOpen(false);
  };

  const handleFocus = (event) => {
    if (searchTerm.length > 0) {
      setAnchorEl(event.currentTarget);
      setOpen(true);
    }
  };

  return (
    <Box sx={{ position: 'relative', width: '100%' }}>
      <Paper
        component="form"
        onSubmit={handleSearchSubmit}
        elevation={2}
        sx={{
          p: '2px 4px',
          display: 'flex',
          alignItems: 'center',
          width: '100%',
          borderRadius: 3,
          border: '1px solid',
          borderColor: open ? 'primary.main' : 'transparent',
          transition: 'all 0.3s'
        }}
      >
        <IconButton sx={{ p: '10px' }} aria-label="search">
          <SearchIcon color={open ? 'primary' : 'action'} />
        </IconButton>
        
        <InputBase
          sx={{ ml: 1, flex: 1 }}
          placeholder={placeholder}
          value={searchTerm}
          onChange={handleSearchChange}
          onFocus={handleFocus}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
        />
        
        {searchTerm && (
          <IconButton sx={{ p: '10px' }} onClick={handleClear}>
            <ClearIcon />
          </IconButton>
        )}
      </Paper>

      <Popper
        open={open}
        anchorEl={anchorEl}
        placement="bottom-start"
        transition
        sx={{ width: anchorEl?.clientWidth, zIndex: 1300 }}
      >
        {({ TransitionProps }) => (
          <Fade {...TransitionProps} timeout={350}>
            <MenuPaper elevation={4} sx={{ mt: 1, borderRadius: 2, maxHeight: 400, overflow: 'auto' }}>
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <>
                  <Box sx={{ p: 2, pb: 1 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      Pencarian Terakhir
                    </Typography>
                  </Box>
                  <List dense>
                    {recentSearches.map((item, index) => (
                      <ListItem 
                        key={index}
                        button
                        onClick={() => handleSuggestionClick(item)}
                        sx={{ px: 2 }}
                      >
                        <ListItemIcon sx={{ minWidth: 36 }}>
                          <HistoryIcon fontSize="small" color="action" />
                        </ListItemIcon>
                        <ListItemText primary={item} />
                      </ListItem>
                    ))}
                  </List>
                  <Divider />
                </>
              )}

              {/* Popular Searches */}
              {popularSearches.length > 0 && (
                <>
                  <Box sx={{ p: 2, pb: 1 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      Pencarian Populer
                    </Typography>
                  </Box>
                  <Box sx={{ px: 2, pb: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {popularSearches.map((item, index) => (
                      <Chip
                        key={index}
                        label={item}
                        size="small"
                        icon={<TrendingIcon />}
                        onClick={() => handleSuggestionClick(item)}
                        sx={{ 
                          bgcolor: 'grey.100',
                          '&:hover': { bgcolor: 'primary.50' }
                        }}
                      />
                    ))}
                  </Box>
                  <Divider />
                </>
              )}

              {/* Suggestions */}
              {suggestions.length > 0 ? (
                <>
                  <Box sx={{ p: 2, pb: 1 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      Saran Pencarian
                    </Typography>
                  </Box>
                  <List>
                    {suggestions.map((suggestion, index) => (
                      <ListItem 
                        key={index}
                        button
                        onClick={() => handleSuggestionClick(suggestion)}
                        sx={{ px: 2 }}
                      >
                        <ListItemIcon sx={{ minWidth: 36 }}>
                          {suggestion.includes('+') || suggestion.includes('-') ? (
                            <BloodIcon fontSize="small" color="error" />
                          ) : (
                            <LocationIcon fontSize="small" color="action" />
                          )}
                        </ListItemIcon>
                        <ListItemText 
                          primary={suggestion}
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </>
              ) : searchTerm && (
                <Box sx={{ p: 3, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Tidak ada hasil untuk &quot;{searchTerm}&quot;
                  </Typography>
                </Box>
              )}
            </MenuPaper>
          </Fade>
        )}
      </Popper>
    </Box>
  );
};

export default SearchBar;