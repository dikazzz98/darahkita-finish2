import { createTheme } from '@mui/material/styles';

// Color palette
const colors = {
  primary: {
    main: '#c62828',
    light: '#ef5350',
    dark: '#b71c1c',
    contrastText: '#ffffff',
    50: '#ffebee',
    100: '#ffcdd2',
    200: '#ef9a9a',
    300: '#e57373',
    400: '#ef5350',
    500: '#f44336',
    600: '#e53935',
    700: '#d32f2f',
    800: '#c62828',
    900: '#b71c1c'
  },
  secondary: {
    main: '#2c3e50',
    light: '#4b6584',
    dark: '#1e2b37',
    contrastText: '#ffffff',
    50: '#f8f9fa',
    100: '#e9ecef',
    200: '#dee2e6',
    300: '#ced4da',
    400: '#adb5bd',
    500: '#6c757d',
    600: '#495057',
    700: '#343a40',
    800: '#2c3e50',
    900: '#1e2b37'
  },
  success: {
    main: '#2e7d32',
    light: '#4caf50',
    dark: '#1b5e20',
    contrastText: '#ffffff',
    50: '#e8f5e9',
    100: '#c8e6c9',
    200: '#a5d6a7',
    300: '#81c784',
    400: '#66bb6a',
    500: '#4caf50',
    600: '#43a047',
    700: '#388e3c',
    800: '#2e7d32',
    900: '#1b5e20'
  },
  warning: {
    main: '#ed6c02',
    light: '#ff9800',
    dark: '#e65100',
    contrastText: '#ffffff',
    50: '#fff3e0',
    100: '#ffe0b2',
    200: '#ffcc80',
    300: '#ffb74d',
    400: '#ffa726',
    500: '#ff9800',
    600: '#fb8c00',
    700: '#f57c00',
    800: '#ef6c00',
    900: '#e65100'
  },
  error: {
    main: '#d32f2f',
    light: '#ef5350',
    dark: '#c62828',
    contrastText: '#ffffff',
    50: '#ffebee',
    100: '#ffcdd2',
    200: '#ef9a9a',
    300: '#e57373',
    400: '#ef5350',
    500: '#f44336',
    600: '#e53935',
    700: '#d32f2f',
    800: '#c62828',
    900: '#b71c1c'
  },
  info: {
    main: '#0288d1',
    light: '#03a9f4',
    dark: '#01579b',
    contrastText: '#ffffff',
    50: '#e1f5fe',
    100: '#b3e5fc',
    200: '#81d4fa',
    300: '#4fc3f7',
    400: '#29b6f6',
    500: '#03a9f4',
    600: '#039be5',
    700: '#0288d1',
    800: '#0277bd',
    900: '#01579b'
  },
  grey: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#eeeeee',
    300: '#e0e0e0',
    400: '#bdbdbd',
    500: '#9e9e9e',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121'
  }
};

// Typography
const typography = {
  fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
  h1: {
    fontWeight: 700,
    fontSize: '3.5rem',
    lineHeight: 1.2,
    '@media (max-width:600px)': {
      fontSize: '2.5rem'
    }
  },
  h2: {
    fontWeight: 700,
    fontSize: '3rem',
    lineHeight: 1.2,
    '@media (max-width:600px)': {
      fontSize: '2.2rem'
    }
  },
  h3: {
    fontWeight: 600,
    fontSize: '2.5rem',
    lineHeight: 1.3,
    '@media (max-width:600px)': {
      fontSize: '2rem'
    }
  },
  h4: {
    fontWeight: 600,
    fontSize: '2rem',
    lineHeight: 1.4,
    '@media (max-width:600px)': {
      fontSize: '1.5rem'
    }
  },
  h5: {
    fontWeight: 500,
    fontSize: '1.5rem',
    lineHeight: 1.5,
    '@media (max-width:600px)': {
      fontSize: '1.25rem'
    }
  },
  h6: {
    fontWeight: 500,
    fontSize: '1.25rem',
    lineHeight: 1.6,
    '@media (max-width:600px)': {
      fontSize: '1.1rem'
    }
  },
  subtitle1: {
    fontSize: '1.125rem',
    lineHeight: 1.5,
    fontWeight: 400
  },
  subtitle2: {
    fontSize: '0.875rem',
    lineHeight: 1.5,
    fontWeight: 500
  },
  body1: {
    fontSize: '1rem',
    lineHeight: 1.6,
    fontWeight: 400
  },
  body2: {
    fontSize: '0.875rem',
    lineHeight: 1.6,
    fontWeight: 400
  },
  button: {
    fontSize: '0.875rem',
    fontWeight: 600,
    textTransform: 'none'
  },
  caption: {
    fontSize: '0.75rem',
    lineHeight: 1.5,
    fontWeight: 400
  },
  overline: {
    fontSize: '0.75rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    lineHeight: 2
  }
};

// Breakpoints
const breakpoints = {
  values: {
    xs: 0,
    sm: 600,
    md: 960,
    lg: 1280,
    xl: 1920
  }
};

// Spacing
const spacing = 8;

// Shape
const shape = {
  borderRadius: 8,
  borderRadiusSm: 4,
  borderRadiusLg: 12
};

// Shadows
const shadows = [
  'none',
  '0px 2px 4px rgba(0,0,0,0.05)',
  '0px 4px 8px rgba(0,0,0,0.05)',
  '0px 8px 16px rgba(0,0,0,0.05)',
  '0px 12px 24px rgba(0,0,0,0.05)',
  '0px 16px 32px rgba(0,0,0,0.05)',
  '0px 20px 40px rgba(0,0,0,0.05)',
  '0px 24px 48px rgba(0,0,0,0.05)',
  '0px 28px 56px rgba(0,0,0,0.05)',
  '0px 32px 64px rgba(0,0,0,0.05)',
  '0px 36px 72px rgba(0,0,0,0.05)',
  '0px 40px 80px rgba(0,0,0,0.05)',
  '0px 44px 88px rgba(0,0,0,0.05)',
  '0px 48px 96px rgba(0,0,0,0.05)',
  '0px 52px 104px rgba(0,0,0,0.05)',
  '0px 56px 112px rgba(0,0,0,0.05)',
  '0px 60px 120px rgba(0,0,0,0.05)',
  '0px 64px 128px rgba(0,0,0,0.05)',
  '0px 68px 136px rgba(0,0,0,0.05)',
  '0px 72px 144px rgba(0,0,0,0.05)',
  '0px 76px 152px rgba(0,0,0,0.05)',
  '0px 80px 160px rgba(0,0,0,0.05)',
  '0px 84px 168px rgba(0,0,0,0.05)',
  '0px 88px 176px rgba(0,0,0,0.05)',
  '0px 92px 184px rgba(0,0,0,0.05)'
];

// Transitions
const transitions = {
  duration: {
    shortest: 150,
    shorter: 200,
    short: 250,
    standard: 300,
    complex: 375,
    enteringScreen: 225,
    leavingScreen: 195
  },
  easing: {
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    easeOut: 'cubic-bezier(0.0, 0, 0.2, 1)',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    sharp: 'cubic-bezier(0.4, 0, 0.6, 1)'
  }
};

// Z-index
const zIndex = {
  mobileStepper: 1000,
  speedDial: 1050,
  appBar: 1100,
  drawer: 1200,
  modal: 1300,
  snackbar: 1400,
  tooltip: 1500
};

// Create theme
const theme = createTheme({
  palette: colors,
  typography,
  breakpoints,
  spacing,
  shape,
  shadows,
  transitions,
  zIndex,
  
  // Custom theme properties
  custom: {
    colors: {
      blood: {
        a: '#c62828',
        b: '#2e7d32',
        ab: '#ed6c02',
        o: '#0288d1',
        aNegative: '#ef5350',
        bNegative: '#4caf50',
        abNegative: '#ff9800',
        oNegative: '#03a9f4'
      },
      status: {
        available: '#2e7d32',
        low: '#ed6c02',
        critical: '#d32f2f',
        unavailable: '#9e9e9e'
      },
      rhesus: {
        positif: '#2e7d32',
        negatif: '#d32f2f'
      }
    },
    gradients: {
      primary: 'linear-gradient(135deg, #c62828 0%, #b71c1c 100%)',
      secondary: 'linear-gradient(135deg, #2c3e50 0%, #1e2b37 100%)',
      success: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)',
      warning: 'linear-gradient(135deg, #ed6c02 0%, #e65100 100%)',
      error: 'linear-gradient(135deg, #d32f2f 0%, #b71c1c 100%)',
      info: 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)'
    },
    shadows: {
      card: '0 4px 20px rgba(0,0,0,0.08)',
      hover: '0 8px 30px rgba(0,0,0,0.12)',
      navbar: '0 2px 10px rgba(0,0,0,0.05)',
      dropdown: '0 10px 30px rgba(0,0,0,0.1)',
      modal: '0 20px 60px rgba(0,0,0,0.3)'
    },
    animations: {
      pulse: 'pulse 2s infinite',
      fadeIn: 'fadeIn 0.3s ease-in',
      slideIn: 'slideIn 0.3s ease-out',
      bounce: 'bounce 1s infinite'
    }
  },

  // Component overrides
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 16px',
          fontWeight: 600,
          textTransform: 'none',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }
        },
        contained: {
          '&:hover': {
            transform: 'translateY(-1px)'
          }
        },
        outlined: {
          borderWidth: 2,
          '&:hover': {
            borderWidth: 2
          }
        },
        sizeLarge: {
          padding: '12px 24px',
          fontSize: '1rem'
        },
        sizeSmall: {
          padding: '4px 12px',
          fontSize: '0.875rem'
        }
      }
    },

    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
            transform: 'translateY(-2px)'
          }
        }
      }
    },

    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12
        },
        elevation1: {
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
        },
        elevation2: {
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
        },
        elevation3: {
          boxShadow: '0 8px 20px rgba(0,0,0,0.05)'
        },
        elevation4: {
          boxShadow: '0 12px 28px rgba(0,0,0,0.05)'
        }
      }
    },

    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
          backgroundColor: '#ffffff'
        }
      }
    },

    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRight: 'none',
          boxShadow: '2px 0 20px rgba(0,0,0,0.05)'
        }
      }
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }
      }
    },

    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          fontWeight: 500
        },
        colorPrimary: {
          backgroundColor: colors.primary[50],
          color: colors.primary.main
        },
        colorSuccess: {
          backgroundColor: colors.success[50],
          color: colors.success.main
        },
        colorWarning: {
          backgroundColor: colors.warning[50],
          color: colors.warning.main
        },
        colorError: {
          backgroundColor: colors.error[50],
          color: colors.error.main
        }
      }
    },

    MuiAvatar: {
      styleOverrides: {
        root: {
          fontWeight: 600
        },
        colorDefault: {
          backgroundColor: colors.primary[100],
          color: colors.primary.main
        }
      }
    },

    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          border: '1px solid transparent'
        },
        standardSuccess: {
          backgroundColor: colors.success[50],
          color: colors.success.main,
          borderColor: colors.success[200]
        },
        standardError: {
          backgroundColor: colors.error[50],
          color: colors.error.main,
          borderColor: colors.error[200]
        },
        standardWarning: {
          backgroundColor: colors.warning[50],
          color: colors.warning.main,
          borderColor: colors.warning[200]
        },
        standardInfo: {
          backgroundColor: colors.info[50],
          color: colors.info.main,
          borderColor: colors.info[200]
        }
      }
    },

    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${colors.grey[200]}`,
          padding: '16px'
        },
        head: {
          fontWeight: 600,
          backgroundColor: colors.grey[50],
          color: colors.grey[700]
        }
      }
    },

    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '0.95rem',
          minHeight: 48,
          '&.Mui-selected': {
            fontWeight: 600
          }
        }
      }
    },

    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 3,
          borderTopLeftRadius: 3,
          borderTopRightRadius: 3
        }
      }
    },

    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: colors.primary.main
            }
          }
        }
      }
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8
        }
      }
    },

    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: 8
        }
      }
    },

    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          margin: '4px 8px',
          '&.Mui-selected': {
            backgroundColor: colors.primary[50],
            '&:hover': {
              backgroundColor: colors.primary[100]
            }
          }
        }
      }
    },

    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          '&.Mui-checked': {
            color: colors.primary.main,
            '& + .MuiSwitch-track': {
              backgroundColor: colors.primary.light
            }
          }
        }
      }
    },

    MuiSlider: {
      styleOverrides: {
        root: {
          color: colors.primary.main
        }
      }
    },

    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          backgroundColor: colors.grey[200]
        },
        bar: {
          borderRadius: 4
        }
      }
    },

    MuiCircularProgress: {
      styleOverrides: {
        root: {
          color: colors.primary.main
        }
      }
    },

    MuiSkeleton: {
      styleOverrides: {
        root: {
          backgroundColor: colors.grey[200],
          borderRadius: 4
        }
      }
    },

    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: colors.grey[800],
          borderRadius: 4,
          fontSize: '0.75rem',
          padding: '6px 12px'
        }
      }
    },

    MuiBadge: {
      styleOverrides: {
        badge: {
          fontWeight: 600
        }
      }
    },

    MuiSnackbar: {
      styleOverrides: {
        root: {
          '& .MuiAlert-root': {
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
          }
        }
      }
    },

    MuiBackdrop: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(4px)'
        }
      }
    }
  }
});

export default theme;