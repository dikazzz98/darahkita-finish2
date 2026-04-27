class FormattingService {
  constructor() {
    this.currencyFormatter = new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });

    this.numberFormatter = new Intl.NumberFormat('id-ID');
    
    this.dateFormatter = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    this.timeFormatter = new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });

    this.datetimeFormatter = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Format currency (IDR)
  currency(value, options = {}) {
    if (value === null || value === undefined) return '-';
    
    const {
      showSymbol = true,
      showZero = true,
      defaultValue = '-'
    } = options;

    if (!showZero && value === 0) return defaultValue;

    if (!showSymbol) {
      return this.numberFormatter.format(value);
    }

    return this.currencyFormatter.format(value);
  }

  // Format number with thousand separators
  number(value, options = {}) {
    if (value === null || value === undefined) return '-';
    
    const {
      minimumFractionDigits = 0,
      maximumFractionDigits = 0,
      defaultValue = '-'
    } = options;

    if (value === 0 && options.hideZero) return defaultValue;

    const formatter = new Intl.NumberFormat('id-ID', {
      minimumFractionDigits,
      maximumFractionDigits
    });

    return formatter.format(value);
  }

  // Format percentage
  percentage(value, options = {}) {
    if (value === null || value === undefined) return '-';
    
    const {
      decimals = 0,
      includeSymbol = true,
      defaultValue = '-'
    } = options;

    if (value === 0 && options.hideZero) return defaultValue;

    const formatted = value.toFixed(decimals);
    return includeSymbol ? `${formatted}%` : formatted;
  }

  // Format date
  date(value, options = {}) {
    if (!value) return '-';

    const {
      format = 'long', // 'short', 'long', 'full', 'iso', 'relative'
      defaultValue = '-'
    } = options;

    const date = new Date(value);

    if (isNaN(date.getTime())) return defaultValue;

    switch (format) {
      case 'short':
        return date.toLocaleDateString('id-ID', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        }).replace(/\//g, '-');
      
      case 'long':
        return this.dateFormatter.format(date);
      
      case 'full':
        return date.toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });
      
      case 'iso':
        return date.toISOString().split('T')[0];
      
      case 'relative':
        return this.relativeTime(date);
      
      default:
        return this.dateFormatter.format(date);
    }
  }

  // Format time
  time(value, options = {}) {
    if (!value) return '-';

    const {
      format = 'short', // 'short', 'long'
      defaultValue = '-'
    } = options;

    const date = new Date(value);

    if (isNaN(date.getTime())) return defaultValue;

    if (format === 'long') {
      return date.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    }

    return this.timeFormatter.format(date);
  }

  // Format datetime
  datetime(value, options = {}) {
    if (!value) return '-';

    const {
      format = 'long',
      defaultValue = '-'
    } = options;

    const date = new Date(value);

    if (isNaN(date.getTime())) return defaultValue;

    if (format === 'short') {
      return `${this.date(value, { format: 'short' })} ${this.time(value)}`;
    }

    return this.datetimeFormatter.format(date);
  }

  // Format relative time (e.g., "2 jam yang lalu", "besok")
  relativeTime(value) {
    if (!value) return '-';

    const date = new Date(value);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const diffInMonths = Math.floor(diffInDays / 30);
    const diffInYears = Math.floor(diffInDays / 365);

    if (diffInSeconds < 60) {
      return 'baru saja';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} menit yang lalu`;
    } else if (diffInHours < 24) {
      return `${diffInHours} jam yang lalu`;
    } else if (diffInDays === 1) {
      return 'kemarin';
    } else if (diffInDays < 7) {
      return `${diffInDays} hari yang lalu`;
    } else if (diffInDays < 30) {
      const weeks = Math.floor(diffInDays / 7);
      return `${weeks} minggu yang lalu`;
    } else if (diffInMonths < 12) {
      return `${diffInMonths} bulan yang lalu`;
    } else {
      return `${diffInYears} tahun yang lalu`;
    }
  }

  // Format phone number
  phone(value, options = {}) {
    if (!value) return '-';

    const {
      format = 'international', // 'local', 'international', 'whatsapp'
      defaultValue = '-'
    } = options;

    // Remove non-numeric characters
    const cleaned = value.replace(/\D/g, '');

    if (!cleaned) return defaultValue;

    // Handle Indonesian phone numbers
    if (cleaned.startsWith('62')) {
      if (format === 'whatsapp') {
        return cleaned;
      }
      
      if (format === 'local') {
        return '0' + cleaned.substring(2);
      }
      
      // International format
      return cleaned.replace(/(\d{2})(\d{3})(\d{3,4})(\d{4})/, '+$1 $2-$3-$4');
    } else if (cleaned.startsWith('0')) {
      if (format === 'whatsapp') {
        return '62' + cleaned.substring(1);
      }
      
      if (format === 'international') {
        return '+62 ' + cleaned.substring(1).replace(/(\d{3})(\d{3,4})(\d{4})/, '$1-$2-$3');
      }
      
      // Local format
      return cleaned.replace(/(\d{4})(\d{4})(\d{4})/, '$1-$2-$3');
    }

    return cleaned;
  }

  // Format blood type
  bloodType(type, options = {}) {
    if (!type) return '-';

    const {
      showRhesus = true,
      emoji = false
    } = options;

    const bloodEmoji = {
      'A+': '🅰️➕',
      'A-': '🅰️➖',
      'B+': '🅱️➕',
      'B-': '🅱️➖',
      'O+': '🅾️➕',
      'O-': '🅾️➖',
      'AB+': '🆎➕',
      'AB-': '🆎➖'
    };

    if (emoji) {
      return bloodEmoji[type] || type;
    }

    return type;
  }

  // Format address
  address(address, options = {}) {
    if (!address) return '-';

    const {
      format = 'full', // 'full', 'short', 'compact'
      separator = ', '
    } = options;

    if (typeof address === 'string') {
      return address;
    }

    const parts = [];

    if (address.street) parts.push(address.street);
    if (address.rt || address.rw) {
      const rtRw = [];
      if (address.rt) rtRw.push(`RT ${address.rt}`);
      if (address.rw) rtRw.push(`RW ${address.rw}`);
      if (rtRw.length > 0) parts.push(rtRw.join(' '));
    }
    if (address.village) parts.push(address.village);
    if (address.district) parts.push(address.district);
    if (address.city) parts.push(address.city);
    if (address.province) parts.push(address.province);
    if (address.postalCode) parts.push(address.postalCode);

    return parts.join(separator);
  }

  // Format file size
  fileSize(bytes, options = {}) {
    if (bytes === 0) return '0 Bytes';
    if (!bytes) return '-';

    const {
      decimals = 2,
      format = 'auto' // 'auto', 'bytes', 'kb', 'mb', 'gb'
    } = options;

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

    if (format !== 'auto') {
      const index = sizes.indexOf(format.toUpperCase());
      if (index !== -1) {
        const value = bytes / Math.pow(k, index);
        return `${value.toFixed(dm)} ${sizes[index]}`;
      }
    }

    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  }

  // Format duration
  duration(seconds, options = {}) {
    if (!seconds) return '-';

    const {
      format = 'auto', // 'auto', 'full', 'short', 'colon'
      showSeconds = true
    } = options;

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (format === 'colon') {
      const parts = [];
      if (hours > 0) parts.push(hours.toString().padStart(2, '0'));
      parts.push(minutes.toString().padStart(2, '0'));
      if (showSeconds) parts.push(secs.toString().padStart(2, '0'));
      return parts.join(':');
    }

    const parts = [];
    if (hours > 0) parts.push(`${hours} jam`);
    if (minutes > 0) parts.push(`${minutes} menit`);
    if (showSeconds && secs > 0) parts.push(`${secs} detik`);

    if (format === 'short') {
      return parts.map(p => p.split(' ')[0]).join(' ');
    }

    return parts.join(' ');
  }

  // Format distance
  distance(meters, options = {}) {
    if (!meters && meters !== 0) return '-';

    const {
      format = 'auto', // 'auto', 'meters', 'kilometers'
      decimals = 1
    } = options;

    if (format === 'meters' || (format === 'auto' && meters < 1000)) {
      return `${Math.round(meters)} m`;
    }

    const km = meters / 1000;
    return `${km.toFixed(decimals)} km`;
  }

  // Format blood quantity
  bloodQuantity(quantity, options = {}) {
    if (!quantity && quantity !== 0) return '-';

    const {
      format = 'full', // 'full', 'short', 'ml'
      showUnit = true
    } = options;

    const ml = quantity * 350; // 1 kantong = 350 ml

    if (format === 'ml') {
      return showUnit ? `${ml} ml` : ml.toString();
    }

    if (format === 'short') {
      return showUnit ? `${quantity} ktg` : quantity.toString();
    }

    return showUnit ? `${quantity} kantong` : quantity.toString();
  }

  // Format full name
  fullName(person, options = {}) {
    if (!person) return '-';

    const {
      format = 'full', // 'full', 'short', 'initial'
      title = false,
      defaultValue = '-'
    } = options;

    const parts = [];

    if (title && person.title) parts.push(person.title);
    if (person.firstName) parts.push(person.firstName);
    if (person.lastName) parts.push(person.lastName);

    if (parts.length === 0) return defaultValue;

    if (format === 'short') {
      return `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`;
    }

    if (format === 'initial') {
      return parts.map(p => p.charAt(0)).join('');
    }

    return parts.join(' ');
  }

  // Format hospital name
  hospitalName(hospital, options = {}) {
    if (!hospital) return '-';

    const {
      format = 'full', // 'full', 'short', 'type'
      showType = true,
      defaultValue = '-'
    } = options;

    if (typeof hospital === 'string') return hospital;

    if (format === 'type') {
      return hospital.type || 'Rumah Sakit';
    }

    if (format === 'short') {
      return hospital.shortName || hospital.name || defaultValue;
    }

    const parts = [];
    if (showType && hospital.type) parts.push(hospital.type);
    if (hospital.name) parts.push(hospital.name);

    return parts.join(' ') || defaultValue;
  }

  // Format status with badge
  status(value, options = {}) {
    const statusMap = {
      pending: { label: 'Menunggu', color: 'warning' },
      approved: { label: 'Disetujui', color: 'success' },
      rejected: { label: 'Ditolak', color: 'error' },
      completed: { label: 'Selesai', color: 'success' },
      cancelled: { label: 'Dibatalkan', color: 'error' },
      active: { label: 'Aktif', color: 'success' },
      inactive: { label: 'Tidak Aktif', color: 'error' },
      verified: { label: 'Terverifikasi', color: 'success' },
      unverified: { label: 'Belum Verifikasi', color: 'warning' },
      available: { label: 'Tersedia', color: 'success' },
      unavailable: { label: 'Tidak Tersedia', color: 'error' },
      low: { label: 'Menipis', color: 'warning' },
      critical: { label: 'Kritis', color: 'error' }
    };

    const {
      format = 'label' // 'label', 'badge', 'chip'
    } = options;

    const status = statusMap[value] || { label: value, color: 'default' };

    return status.label;
  }

  // Get status color
  statusColor(value) {
    const colorMap = {
      pending: 'warning',
      approved: 'success',
      rejected: 'error',
      completed: 'success',
      cancelled: 'error',
      active: 'success',
      inactive: 'error',
      verified: 'success',
      unverified: 'warning',
      available: 'success',
      unavailable: 'error',
      low: 'warning',
      critical: 'error'
    };

    return colorMap[value] || 'default';
  }

  // Format array as list
  list(items, options = {}) {
    if (!items || items.length === 0) return '-';

    const {
      format = 'comma', // 'comma', 'and', 'or', 'bullet'
      maxItems = Infinity,
      truncateText = '...'
    } = options;

    let displayItems = items;
    if (items.length > maxItems) {
      displayItems = items.slice(0, maxItems);
      displayItems.push(truncateText);
    }

    if (format === 'and') {
      const last = displayItems.pop();
      return displayItems.length > 0
        ? `${displayItems.join(', ')} dan ${last}`
        : last;
    }

    if (format === 'or') {
      const last = displayItems.pop();
      return displayItems.length > 0
        ? `${displayItems.join(', ')} atau ${last}`
        : last;
    }

    if (format === 'bullet') {
      return displayItems.map(item => `• ${item}`).join('\n');
    }

    return displayItems.join(', ');
  }

  // Truncate text
  truncate(text, length = 100, options = {}) {
    if (!text) return '-';

    const {
      ellipsis = '...',
      wordBoundary = true
    } = options;

    if (text.length <= length) return text;

    let truncated = text.substring(0, length);

    if (wordBoundary) {
      const lastSpace = truncated.lastIndexOf(' ');
      if (lastSpace > 0) {
        truncated = truncated.substring(0, lastSpace);
      }
    }

    return truncated + ellipsis;
  }

  // Format initials
  initials(name, options = {}) {
    if (!name) return '?';

    const {
      count = 2,
      uppercase = true
    } = options;

    const words = name.split(' ').filter(w => w.length > 0);
    let initials = '';

    for (let i = 0; i < Math.min(count, words.length); i++) {
      initials += words[i].charAt(0);
    }

    return uppercase ? initials.toUpperCase() : initials;
  }
}

// Create singleton instance
const formattingService = new FormattingService();

export default formattingService;