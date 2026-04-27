class ValidationService {
  constructor() {
    this.rules = {
      required: (value) => ({
        isValid: value !== undefined && value !== null && value !== '',
        message: 'Field ini wajib diisi'
      }),
      
      email: (value) => ({
        isValid: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: 'Format email tidak valid'
      }),
      
      phone: (value) => ({
        isValid: /^[0-9]{10,13}$/.test(value),
        message: 'Nomor telepon harus 10-13 digit angka'
      }),
      
      minLength: (value, min) => ({
        isValid: value && value.length >= min,
        message: `Minimal ${min} karakter`
      }),
      
      maxLength: (value, max) => ({
        isValid: value && value.length <= max,
        message: `Maksimal ${max} karakter`
      }),
      
      minValue: (value, min) => ({
        isValid: Number(value) >= min,
        message: `Nilai minimal ${min}`
      }),
      
      maxValue: (value, max) => ({
        isValid: Number(value) <= max,
        message: `Nilai maksimal ${max}`
      }),
      
      numeric: (value) => ({
        isValid: /^\d+$/.test(value),
        message: 'Harus berupa angka'
      }),
      
      alpha: (value) => ({
        isValid: /^[a-zA-Z\s]+$/.test(value),
        message: 'Hanya boleh huruf'
      }),
      
      alphanumeric: (value) => ({
        isValid: /^[a-zA-Z0-9\s]+$/.test(value),
        message: 'Hanya boleh huruf dan angka'
      }),
      
      password: (value) => ({
        isValid: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/.test(value),
        message: 'Password minimal 6 karakter, mengandung huruf dan angka'
      }),
      
      confirmPassword: (value, password) => ({
        isValid: value === password,
        message: 'Password tidak cocok'
      }),
      
      url: (value) => ({
        isValid: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(value),
        message: 'Format URL tidak valid'
      }),
      
      date: (value) => ({
        isValid: !isNaN(Date.parse(value)),
        message: 'Format tanggal tidak valid'
      }),
      
      futureDate: (value) => ({
        isValid: new Date(value) > new Date(),
        message: 'Tanggal harus di masa depan'
      }),
      
      pastDate: (value) => ({
        isValid: new Date(value) < new Date(),
        message: 'Tanggal harus di masa lalu'
      }),
      
      age: (value, minAge = 17, maxAge = 60) => {
        const birthDate = new Date(value);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        
        return {
          isValid: age >= minAge && age <= maxAge,
          message: `Usia harus antara ${minAge} - ${maxAge} tahun`
        };
      },
      
      bloodType: (value) => ({
        isValid: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].includes(value),
        message: 'Golongan darah tidak valid'
      }),
      
      weight: (value) => ({
        isValid: Number(value) >= 45,
        message: 'Berat badan minimal 45 kg untuk donor'
      }),
      
      nik: (value) => ({
        isValid: /^[0-9]{16}$/.test(value),
        message: 'NIK harus 16 digit angka'
      }),
      
      postalCode: (value) => ({
        isValid: /^[0-9]{5}$/.test(value),
        message: 'Kode pos harus 5 digit angka'
      })
    };
  }

  // Validate single field
  validateField(field, value, rules = [], context = {}) {
    const errors = [];

    rules.forEach(rule => {
      if (typeof rule === 'string') {
        // Simple rule without parameters
        if (this.rules[rule]) {
          const result = this.rules[rule](value);
          if (!result.isValid) {
            errors.push(result.message);
          }
        }
      } else if (typeof rule === 'object') {
        // Rule with parameters
        const [ruleName, ...params] = Object.entries(rule)[0];
        if (this.rules[ruleName]) {
          const result = this.rules[ruleName](value, ...params, context);
          if (!result.isValid) {
            errors.push(result.message);
          }
        }
      }
    });

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Validate form data
  validateForm(formData, validationRules) {
    const errors = {};
    let isValid = true;

    Object.keys(validationRules).forEach(field => {
      const value = formData[field];
      const rules = validationRules[field];
      
      const result = this.validateField(field, value, rules, formData);
      
      if (!result.isValid) {
        errors[field] = result.errors;
        isValid = false;
      }
    });

    return {
      isValid,
      errors
    };
  }

  // Common validation schemas
  schemas = {
    // Login form validation
    login: {
      email: ['required', 'email'],
      password: ['required', { minLength: 6 }]
    },

    // Register form validation
    register: {
      fullName: ['required', { minLength: 3 }, { maxLength: 50 }],
      email: ['required', 'email'],
      phone: ['required', 'phone'],
      password: ['required', 'password'],
      confirmPassword: ['required', { confirmPassword: 'password' }],
      bloodType: ['required', 'bloodType'],
      weight: ['required', 'weight'],
      birthDate: ['required', 'date', 'age']
    },

    // Blood request validation
    bloodRequest: {
      patientName: ['required', { minLength: 3 }],
      patientAge: ['required', 'numeric', { minValue: 0 }, { maxValue: 120 }],
      bloodType: ['required', 'bloodType'],
      quantity: ['required', 'numeric', { minValue: 1 }, { maxValue: 10 }],
      hospitalId: ['required'],
      phone: ['required', 'phone']
    },

    // Donor profile validation
    donorProfile: {
      fullName: ['required', { minLength: 3 }],
      email: ['required', 'email'],
      phone: ['required', 'phone'],
      bloodType: ['required', 'bloodType'],
      weight: ['required', 'weight'],
      height: ['numeric', { minValue: 100 }, { maxValue: 250 }],
      birthDate: ['required', 'date', 'age'],
      address: ['required', { minLength: 10 }],
      city: ['required'],
      province: ['required'],
      postalCode: ['postalCode']
    },

    // Hospital registration validation
    hospital: {
      name: ['required', { minLength: 3 }],
      address: ['required', { minLength: 10 }],
      city: ['required'],
      province: ['required'],
      phone: ['required', 'phone'],
      email: ['required', 'email'],
      emergencyPhone: ['phone']
    },

    // News/article validation
    news: {
      title: ['required', { minLength: 5 }, { maxLength: 200 }],
      content: ['required', { minLength: 50 }],
      category: ['required'],
      image: ['url']
    },

    // Password change validation
    passwordChange: {
      currentPassword: ['required'],
      newPassword: ['required', 'password'],
      confirmPassword: ['required', { confirmPassword: 'newPassword' }]
    },

    // Profile update validation
    profileUpdate: {
      fullName: ['required', { minLength: 3 }],
      phone: ['required', 'phone'],
      address: [{ minLength: 10 }],
      city: [],
      province: []
    },

    // Emergency contact validation
    emergencyContact: {
      name: ['required'],
      phone: ['required', 'phone'],
      relationship: ['required']
    },

    // Feedback validation
    feedback: {
      name: ['required'],
      email: ['required', 'email'],
      message: ['required', { minLength: 10 }, { maxLength: 1000 }],
      rating: ['required', 'numeric', { minValue: 1 }, { maxValue: 5 }]
    }
  };

  // Custom validation methods
  custom = {
    // Validate NIK (Indonesian ID number)
    nik: (nik) => {
      if (!/^[0-9]{16}$/.test(nik)) return false;
      
      // Add NIK validation logic here (checksum, province code, etc.)
      const provinceCode = nik.substring(0, 2);
      const validProvinceCodes = ['11', '12', '13', '14', '15', '16', '17', '18', '19',
        '21', '31', '32', '33', '34', '35', '36', '51', '52', '53', '61', '62', '63',
        '64', '65', '71', '72', '73', '74', '75', '76', '81', '82', '91', '94'];
      
      return validProvinceCodes.includes(provinceCode);
    },

    // Validate NPWP (Tax ID)
    npwp: (npwp) => {
      return /^[0-9]{15}$/.test(npwp.replace(/[.-]/g, ''));
    },

    // Validate BPJS number
    bpjs: (bpjs) => {
      return /^[0-9]{13}$/.test(bpjs);
    },

    // Validate SIM (Driver's license)
    sim: (sim) => {
      return /^[0-9]{12}$/.test(sim);
    },

    // Validate passport
    passport: (passport) => {
      return /^[A-Z][0-9]{8}$/.test(passport);
    },

    // Validate vehicle plate number
    plateNumber: (plate) => {
      return /^[A-Z]{1,2}[0-9]{1,4}[A-Z]{1,3}$/.test(plate.toUpperCase());
    },

    // Validate IBAN
    iban: (iban) => {
      const cleaned = iban.replace(/\s/g, '').toUpperCase();
      const pattern = /^[A-Z]{2}[0-9]{2}[A-Z0-9]{1,30}$/;
      return pattern.test(cleaned);
    },

    // Validate credit card number (Luhn algorithm)
    creditCard: (cardNumber) => {
      const cleaned = cardNumber.replace(/\D/g, '');
      if (cleaned.length < 13 || cleaned.length > 19) return false;

      let sum = 0;
      let alternate = false;
      
      for (let i = cleaned.length - 1; i >= 0; i--) {
        let n = parseInt(cleaned.charAt(i), 10);
        if (alternate) {
          n *= 2;
          if (n > 9) n = (n % 10) + 1;
        }
        sum += n;
        alternate = !alternate;
      }
      
      return sum % 10 === 0;
    },

    // Validate file type
    fileType: (file, allowedTypes) => {
      return allowedTypes.includes(file.type);
    },

    // Validate file size (in MB)
    fileSize: (file, maxSizeMB) => {
      return file.size <= maxSizeMB * 1024 * 1024;
    },

    // Validate image dimensions
    imageDimensions: (file, minWidth, minHeight, maxWidth, maxHeight) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const valid = 
            (!minWidth || img.width >= minWidth) &&
            (!minHeight || img.height >= minHeight) &&
            (!maxWidth || img.width <= maxWidth) &&
            (!maxHeight || img.height <= maxHeight);
          resolve(valid);
        };
        img.src = URL.createObjectURL(file);
      });
    },

    // Validate time format (HH:MM)
    timeFormat: (time) => {
      return /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time);
    },

    // Validate time range
    timeRange: (startTime, endTime) => {
      const start = new Date(`1970-01-01T${startTime}:00`);
      const end = new Date(`1970-01-01T${endTime}:00`);
      return start < end;
    },

    // Validate date range
    dateRange: (startDate, endDate) => {
      return new Date(startDate) <= new Date(endDate);
    },

    // Validate age from birth date
    calculateAge: (birthDate) => {
      const today = new Date();
      const birth = new Date(birthDate);
      let age = today.getFullYear() - birth.getFullYear();
      const monthDiff = today.getMonth() - birth.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
      }
      
      return age;
    },

    // Validate if date is weekend
    isWeekend: (date) => {
      const day = new Date(date).getDay();
      return day === 0 || day === 6;
    },

    // Validate if date is public holiday in Indonesia
    isIndonesianHoliday: (date) => {
      const holidays = [
        '2024-01-01', // Tahun Baru
        '2024-02-10', // Tahun Baru Imlek
        '2024-03-11', // Isra Miraj
        '2024-03-29', // Wafat Yesus Kristus
        '2024-03-31', // Hari Raya Nyepi
        '2024-04-10', // Idul Fitri
        '2024-04-11', // Idul Fitri
        '2024-05-01', // Hari Buruh
        '2024-05-09', // Kenaikan Yesus Kristus
        '2024-05-23', // Hari Raya Waisak
        '2024-06-01', // Hari Lahir Pancasila
        '2024-06-17', // Idul Adha
        '2024-07-07', // Tahun Baru Islam
        '2024-08-17', // Hari Kemerdekaan
        '2024-09-16', // Maulid Nabi Muhammad
        '2024-12-25'  // Hari Natal
      ];
      
      const dateStr = new Date(date).toISOString().split('T')[0];
      return holidays.includes(dateStr);
    }
  };

  // Sanitize input
  sanitize = {
    // Remove HTML tags
    stripHtml: (input) => {
      return input.replace(/<[^>]*>/g, '');
    },

    // Escape HTML special characters
    escapeHtml: (input) => {
      const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      };
      return input.replace(/[&<>"']/g, (m) => map[m]);
    },

    // Trim whitespace
    trim: (input) => {
      return input.trim();
    },

    // Remove extra spaces
    normalizeSpaces: (input) => {
      return input.replace(/\s+/g, ' ').trim();
    },

    // Convert to uppercase
    uppercase: (input) => {
      return input.toUpperCase();
    },

    // Convert to lowercase
    lowercase: (input) => {
      return input.toLowerCase();
    },

    // Capitalize first letter of each word
    capitalizeWords: (input) => {
      return input.replace(/\b\w/g, (l) => l.toUpperCase());
    },

    // Remove non-numeric characters
    onlyNumbers: (input) => {
      return input.replace(/\D/g, '');
    },

    // Remove non-alphanumeric characters
    onlyAlphanumeric: (input) => {
      return input.replace(/[^a-zA-Z0-9]/g, '');
    },

    // Format phone number
    formatPhone: (input) => {
      const numbers = input.replace(/\D/g, '');
      if (numbers.startsWith('0')) {
        return '62' + numbers.substring(1);
      }
      return numbers;
    },

    // Format currency
    formatCurrency: (input) => {
      const numbers = input.replace(/\D/g, '');
      return new Intl.NumberFormat('id-ID').format(numbers);
    }
  };
}

// Create singleton instance
const validationService = new ValidationService();

export default validationService;