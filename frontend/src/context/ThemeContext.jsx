import React, { createContext, useState, useContext, useEffect } from 'react';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import theme from '../styles/theme';

// Create context
const ThemeContext = createContext(null);

// Custom hook to use theme context
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Theme Provider component
export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(() => {
    // Get saved theme from localStorage
    const saved = localStorage.getItem('theme_mode');
    return saved || 'light';
  });

  const [primaryColor, setPrimaryColor] = useState(() => {
    const saved = localStorage.getItem('theme_primary');
    return saved || '#c62828';
  });

  const [fontSize, setFontSize] = useState(() => {
    const saved = localStorage.getItem('theme_font_size');
    return saved || 'medium';
  });

  const [density, setDensity] = useState(() => {
    const saved = localStorage.getItem('theme_density');
    return saved || 'comfortable';
  });

  // Toggle theme mode
  const toggleMode = () => {
    setMode(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Update primary color
  const updatePrimaryColor = (color) => {
    setPrimaryColor(color);
  };

  // Update font size
  const updateFontSize = (size) => {
    setFontSize(size);
  };

  // Update density
  const updateDensity = (newDensity) => {
    setDensity(newDensity);
  };

  // Reset to default
  const resetToDefault = () => {
    setMode('light');
    setPrimaryColor('#c62828');
    setFontSize('medium');
    setDensity('comfortable');
  };

  // Save preferences to localStorage
  useEffect(() => {
    localStorage.setItem('theme_mode', mode);
    localStorage.setItem('theme_primary', primaryColor);
    localStorage.setItem('theme_font_size', fontSize);
    localStorage.setItem('theme_density', density);
  }, [mode, primaryColor, fontSize, density]);

  // Apply font size to root element
  useEffect(() => {
    const root = document.documentElement;
    const sizes = {
      small: '14px',
      medium: '16px',
      large: '18px'
    };
    root.style.fontSize = sizes[fontSize] || '16px';
  }, [fontSize]);

  // Apply density to root element
  useEffect(() => {
    const root = document.documentElement;
    const spacing = {
      compact: '4px',
      comfortable: '8px',
      relaxed: '12px'
    };
    root.style.setProperty('--theme-spacing', spacing[density]);
  }, [density]);

  // Create dynamic theme based on preferences
  const getTheme = () => {
    const baseTheme = { ...theme };

    // Override primary color
    if (baseTheme.palette) {
      baseTheme.palette.primary.main = primaryColor;
      
      // Generate shades
      const shades = generateShades(primaryColor);
      baseTheme.palette.primary = {
        ...baseTheme.palette.primary,
        ...shades
      };
    }

    // Apply dark mode
    if (mode === 'dark') {
      baseTheme.palette.mode = 'dark';
      baseTheme.palette.background = {
        default: '#121212',
        paper: '#1e1e1e'
      };
      baseTheme.palette.text = {
        primary: '#ffffff',
        secondary: '#b0b0b0',
        disabled: '#6c6c6c'
      };
    }

    return baseTheme;
  };

  // Helper to generate color shades
  const generateShades = (color) => {
    // Simple shade generation
    return {
      50: color + '20',
      100: color + '30',
      200: color + '40',
      300: color + '50',
      400: color + '60',
      500: color,
      600: color + 'e0',
      700: color + 'c0',
      800: color + 'a0',
      900: color + '80'
    };
  };

  // Get CSS variables
  const getCSSVariables = () => {
    return {
      '--primary-color': primaryColor,
      '--primary-light': primaryColor + '80',
      '--primary-dark': primaryColor + 'c0',
      '--theme-mode': mode,
      '--theme-font-size': fontSize,
      '--theme-density': density
    };
  };

  // Context value
  const value = {
    mode,
    primaryColor,
    fontSize,
    density,
    toggleMode,
    updatePrimaryColor,
    updateFontSize,
    updateDensity,
    resetToDefault,
    getCSSVariables
  };

  return (
    <ThemeContext.Provider value={value}>
      <MuiThemeProvider theme={getTheme()}>
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};

export default ThemeContext;