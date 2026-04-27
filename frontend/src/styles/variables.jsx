// ===== DESIGN SYSTEM VARIABLES =====

// Colors
export const colors = {
  primary: {
    main: '#c62828',
    light: '#ef5350',
    dark: '#b71c1c',
    contrast: '#ffffff',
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
    contrast: '#ffffff',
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
    contrast: '#ffffff',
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
    contrast: '#ffffff',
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
    contrast: '#ffffff',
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
    contrast: '#ffffff',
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
  },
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
};

// Typography
export const typography = {
  fontFamily: {
    primary: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    secondary: '"Roboto", "Helvetica", "Arial", sans-serif',
    mono: '"Courier New", monospace'
  },
  fontWeight: {
    light: 300,
    regular: 400,
    medium: 500,
    semiBold: 600,
    bold: 700,
    extraBold: 800
  },
  fontSize: {
    xs: '0.75rem',     // 12px
    sm: '0.875rem',    // 14px
    base: '1rem',      // 16px
    lg: '1.125rem',    // 18px
    xl: '1.25rem',     // 20px
    '2xl': '1.5rem',   // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem',  // 36px
    '5xl': '3rem',     // 48px
    '6xl': '3.75rem',  // 60px
    '7xl': '4.5rem',   // 72px
    '8xl': '6rem',     // 96px
    '9xl': '8rem'      // 128px
  },
  lineHeight: {
    none: 1,
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2
  },
  letterSpacing: {
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0',
    wide: '0.025em',
    wider: '0.05em',
    widest: '0.1em'
  }
};

// Spacing
export const spacing = {
  0: '0',
  1: '0.25rem',   // 4px
  2: '0.5rem',    // 8px
  3: '0.75rem',   // 12px
  4: '1rem',      // 16px
  5: '1.25rem',   // 20px
  6: '1.5rem',    // 24px
  8: '2rem',      // 32px
  10: '2.5rem',   // 40px
  12: '3rem',     // 48px
  16: '4rem',     // 64px
  20: '5rem',     // 80px
  24: '6rem',     // 96px
  32: '8rem',     // 128px
  40: '10rem',    // 160px
  48: '12rem',    // 192px
  56: '14rem',    // 224px
  64: '16rem'     // 256px
};

// Breakpoints
export const breakpoints = {
  xs: 0,
  sm: 600,
  md: 960,
  lg: 1280,
  xl: 1920,
  values: {
    xs: 0,
    sm: 600,
    md: 960,
    lg: 1280,
    xl: 1920
  }
};

// Z-index
export const zIndex = {
  hide: -1,
  auto: 'auto',
  base: 0,
  docked: 10,
  dropdown: 1000,
  sticky: 1100,
  banner: 1200,
  overlay: 1300,
  modal: 1400,
  popover: 1500,
  skipLink: 1600,
  toast: 1700,
  tooltip: 1800
};

// Shadows
export const shadows = {
  none: 'none',
  xs: '0 1px 2px rgba(0,0,0,0.05)',
  sm: '0 1px 3px rgba(0,0,0,0.1)',
  base: '0 4px 6px rgba(0,0,0,0.1)',
  md: '0 6px 10px rgba(0,0,0,0.1)',
  lg: '0 10px 15px rgba(0,0,0,0.1)',
  xl: '0 20px 25px rgba(0,0,0,0.1)',
  '2xl': '0 25px 50px rgba(0,0,0,0.25)',
  inner: 'inset 0 2px 4px rgba(0,0,0,0.06)',
  outline: '0 0 0 3px rgba(198,40,40,0.5)',
  card: '0 4px 20px rgba(0,0,0,0.08)',
  hover: '0 8px 30px rgba(0,0,0,0.12)',
  navbar: '0 2px 10px rgba(0,0,0,0.05)',
  dropdown: '0 10px 30px rgba(0,0,0,0.1)',
  modal: '0 20px 60px rgba(0,0,0,0.3)'
};

// Border radius
export const borderRadius = {
  none: '0',
  sm: '0.125rem',   // 2px
  base: '0.25rem',  // 4px
  md: '0.375rem',   // 6px
  lg: '0.5rem',     // 8px
  xl: '0.75rem',    // 12px
  '2xl': '1rem',    // 16px
  '3xl': '1.5rem',  // 24px
  full: '9999px'
};

// Transitions
export const transitions = {
  duration: {
    fastest: '100ms',
    faster: '150ms',
    fast: '200ms',
    normal: '300ms',
    slow: '400ms',
    slower: '500ms',
    slowest: '700ms'
  },
  timing: {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out'
  }
};

// Animations
export const animations = {
  keyframes: {
    fadeIn: `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
    `,
    slideIn: `
      @keyframes slideIn {
        from {
          transform: translateY(20px);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }
    `,
    pulse: `
      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }
    `,
    pulseGlow: `
      @keyframes pulseGlow {
        0% { box-shadow: 0 0 0 0 rgba(198,40,40,0.7); }
        70% { box-shadow: 0 0 0 10px rgba(198,40,40,0); }
        100% { box-shadow: 0 0 0 0 rgba(198,40,40,0); }
      }
    `,
    float: `
      @keyframes float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-10px); }
      }
    `,
    heartbeat: `
      @keyframes heartbeat {
        0% { transform: scale(1); }
        14% { transform: scale(1.3); }
        28% { transform: scale(1); }
        42% { transform: scale(1.3); }
        70% { transform: scale(1); }
      }
    `,
    rotate: `
      @keyframes rotate {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
    `,
    shimmer: `
      @keyframes shimmer {
        0% { background-position: -1000px 0; }
        100% { background-position: 1000px 0; }
      }
    `
  },
  classes: {
    fadeIn: 'fade-in',
    slideIn: 'slide-in',
    pulse: 'pulse',
    float: 'float',
    heartbeat: 'heartbeat'
  }
};

// Gradients
export const gradients = {
  primary: 'linear-gradient(135deg, #c62828 0%, #b71c1c 100%)',
  secondary: 'linear-gradient(135deg, #2c3e50 0%, #1e2b37 100%)',
  success: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)',
  warning: 'linear-gradient(135deg, #ed6c02 0%, #e65100 100%)',
  error: 'linear-gradient(135deg, #d32f2f 0%, #b71c1c 100%)',
  info: 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)',
  blood: 'linear-gradient(135deg, #c62828 0%, #b71c1c 100%)',
  sunset: 'linear-gradient(135deg, #ff6b6b 0%, #c62828 100%)',
  ocean: 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)',
  forest: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)'
};

// Blood type mapping
export const bloodTypeMap = {
  'A+': { color: colors.blood.a, label: 'A+', rhesus: 'positif' },
  'A-': { color: colors.blood.aNegative, label: 'A-', rhesus: 'negatif' },
  'B+': { color: colors.blood.b, label: 'B+', rhesus: 'positif' },
  'B-': { color: colors.blood.bNegative, label: 'B-', rhesus: 'negatif' },
  'AB+': { color: colors.blood.ab, label: 'AB+', rhesus: 'positif' },
  'AB-': { color: colors.blood.abNegative, label: 'AB-', rhesus: 'negatif' },
  'O+': { color: colors.blood.o, label: 'O+', rhesus: 'positif' },
  'O-': { color: colors.blood.oNegative, label: 'O-', rhesus: 'negatif' }
};

// Status mapping
export const statusMap = {
  pending: { label: 'Menunggu', color: colors.warning.main, bg: colors.warning[50] },
  approved: { label: 'Disetujui', color: colors.success.main, bg: colors.success[50] },
  rejected: { label: 'Ditolak', color: colors.error.main, bg: colors.error[50] },
  completed: { label: 'Selesai', color: colors.success.main, bg: colors.success[50] },
  cancelled: { label: 'Dibatalkan', color: colors.grey[600], bg: colors.grey[100] },
  active: { label: 'Aktif', color: colors.success.main, bg: colors.success[50] },
  inactive: { label: 'Tidak Aktif', color: colors.grey[600], bg: colors.grey[100] },
  verified: { label: 'Terverifikasi', color: colors.success.main, bg: colors.success[50] },
  unverified: { label: 'Belum Verifikasi', color: colors.warning.main, bg: colors.warning[50] },
  available: { label: 'Tersedia', color: colors.success.main, bg: colors.success[50] },
  low: { label: 'Menipis', color: colors.warning.main, bg: colors.warning[50] },
  critical: { label: 'Kritis', color: colors.error.main, bg: colors.error[50] },
  unavailable: { label: 'Habis', color: colors.grey[600], bg: colors.grey[100] }
};

// Role mapping
export const roleMap = {
  admin: { label: 'Admin', color: colors.error.main },
  pmi: { label: 'PMI', color: colors.primary.main },
  pendonor: { label: 'Pendonor', color: colors.success.main },
  pasien: { label: 'Pasien', color: colors.info.main },
  sukarelawan: { label: 'Sukarelawan', color: colors.warning.main }
};

// Urgency mapping
export const urgencyMap = {
  low: { label: 'Rendah', color: colors.success.main },
  medium: { label: 'Sedang', color: colors.warning.main },
  high: { label: 'Tinggi', color: colors.error.main },
  emergency: { label: 'Darurat', color: colors.error.main }
};

// Layout constants
export const layout = {
  headerHeight: 64,
  footerHeight: 300,
  sidebarWidth: 280,
  sidebarCollapsedWidth: 80,
  maxWidth: 1280,
  containerPadding: 24
};

// Export all variables
export default {
  colors,
  typography,
  spacing,
  breakpoints,
  zIndex,
  shadows,
  borderRadius,
  transitions,
  animations,
  gradients,
  bloodTypeMap,
  statusMap,
  roleMap,
  urgencyMap,
  layout
};