// Generate unique code
const generateUniqueCode = (prefix = 'DRM') => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

// Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Format date to Indonesian format
const formatDate = (date, format = 'datetime') => {
  if (!date) return '-';
  const d = new Date(date);
  const options = {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  };
  
  if (format === 'datetime') {
    return d.toLocaleDateString('id-ID', {
      ...options,
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  if (format === 'time') {
    return d.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  return d.toLocaleDateString('id-ID', options);
};

// Check if user can donate
const canDonate = (user) => {
  if (!user) return false;
  if (!user.last_donation) return true;
  
  const lastDonation = new Date(user.last_donation);
  const now = new Date();
  const daysDiff = (now - lastDonation) / (1000 * 60 * 60 * 24);
  
  // Minimum 90 days between donations
  return daysDiff >= 90;
};

// Get blood type compatibility
const getCompatibleBloodTypes = (bloodType, rhesus) => {
  const compatibility = {
    'A': ['A', 'O'],
    'B': ['B', 'O'],
    'AB': ['A', 'B', 'AB', 'O'],
    'O': ['O']
  };
  
  const compatibleTypes = compatibility[bloodType] || [];
  
  if (rhesus === '-') {
    // Negative can receive from negative only
    return compatibleTypes;
  } else {
    // Positive can receive from both
    return compatibleTypes;
  }
};

// Check blood compatibility
const isBloodCompatible = (donorBlood, donorRhesus, recipientBlood, recipientRhesus) => {
  const compatibleDonors = getCompatibleBloodTypes(recipientBlood, recipientRhesus);
  return compatibleDonors.includes(donorBlood);
};

// Pagination helper
const paginate = (page = 1, limit = 10) => {
  const offset = (page - 1) * limit;
  return {
    offset,
    limit: parseInt(limit),
    page: parseInt(page)
  };
};

// Format response
const formatResponse = (data, message = 'Success', status = 200) => {
  return {
    status,
    message,
    data,
    timestamp: new Date()
  };
};

// Error handler
const handleError = (error, res, status = 500) => {
  console.error('Error:', error);
  return res.status(status).json({
    status,
    error: error.message || 'Internal server error',
    timestamp: new Date()
  });
};

// Validate email
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// Validate phone number
const validatePhone = (phone) => {
  const re = /^[0-9]{10,13}$/;
  return re.test(phone);
};

// Validate password strength
const validatePassword = (password) => {
  return password && password.length >= 6;
};

// Sanitize input
const sanitizeInput = (input) => {
  if (!input) return '';
  return input.trim().replace(/[<>]/g, '');
};

// Get blood type label
const getBloodTypeLabel = (bloodType, rhesus) => {
  return `${bloodType}${rhesus}`;
};

// Get urgency level label
const getUrgencyLabel = (urgency) => {
  const labels = {
    biasa: 'Biasa',
    urgent: 'Urgent',
    darurat: 'Gawat Darurat'
  };
  return labels[urgency] || urgency;
};

// Get request status label
const getRequestStatusLabel = (status) => {
  const labels = {
    menunggu: 'Menunggu',
    diproses: 'Diproses',
    dipenuhi: 'Dipenuhi',
    dibatalkan: 'Dibatalkan',
    selesai: 'Selesai'
  };
  return labels[status] || status;
};

// Get appointment status label
const getAppointmentStatusLabel = (status) => {
  const labels = {
    pending: 'Menunggu',
    confirmed: 'Dikonfirmasi',
    cancelled: 'Dibatalkan',
    completed: 'Selesai',
    rescheduled: 'Dijadwalkan Ulang'
  };
  return labels[status] || status;
};

// Calculate age from birth date
const calculateAge = (birthDate) => {
  if (!birthDate) return null;
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
};

// Format file size
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Get time ago
const getTimeAgo = (date) => {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now - past;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);
  
  if (diffMins < 1) return 'Baru saja';
  if (diffMins < 60) return `${diffMins} menit yang lalu`;
  if (diffHours < 24) return `${diffHours} jam yang lalu`;
  if (diffDays < 7) return `${diffDays} hari yang lalu`;
  if (diffWeeks < 4) return `${diffWeeks} minggu yang lalu`;
  if (diffMonths < 12) return `${diffMonths} bulan yang lalu`;
  return `${diffYears} tahun yang lalu`;
};

module.exports = {
  generateUniqueCode,
  calculateDistance,
  formatDate,
  canDonate,
  getCompatibleBloodTypes,
  isBloodCompatible,
  paginate,
  formatResponse,
  handleError,
  validateEmail,
  validatePhone,
  validatePassword,
  sanitizeInput,
  getBloodTypeLabel,
  getUrgencyLabel,
  getRequestStatusLabel,
  getAppointmentStatusLabel,
  calculateAge,
  formatFileSize,
  getTimeAgo
};