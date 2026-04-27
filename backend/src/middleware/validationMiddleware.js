const { body, param, query, validationResult } = require('express-validator');

// Validation rules
const validateRegister = [
  body('email').isEmail().normalizeEmail().withMessage('Email tidak valid'),
  body('password').isLength({ min: 6 }).withMessage('Password minimal 6 karakter'),
  body('full_name').notEmpty().trim().withMessage('Nama lengkap wajib diisi'),
  body('role').isIn(['pasien', 'pendonor', 'sukarelawan', 'pmi', 'dokter']).withMessage('Role tidak valid'),
  body('phone').optional().isMobilePhone('id-ID').withMessage('Nomor telepon tidak valid'),
  body('blood_type').optional().isIn(['A', 'B', 'AB', 'O']).withMessage('Golongan darah tidak valid'),
  body('rhesus').optional().isIn(['+', '-']).withMessage('Rhesus tidak valid'),
];

const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Email tidak valid'),
  body('password').notEmpty().withMessage('Password wajib diisi'),
];

const validateDonationRequest = [
  body('blood_type').isIn(['A', 'B', 'AB', 'O']).withMessage('Golongan darah tidak valid'),
  body('rhesus').isIn(['+', '-']).withMessage('Rhesus tidak valid'),
  body('quantity').isInt({ min: 1, max: 10 }).withMessage('Jumlah kantong harus antara 1-10'),
  body('urgency').isIn(['biasa', 'urgent', 'darurat']).withMessage('Urgensi tidak valid'),
  body('hospital_id').optional().isInt().withMessage('ID rumah sakit tidak valid'),
  body('deadline').optional().isDate().withMessage('Format tanggal tidak valid'),
  body('description').optional().isLength({ max: 500 }).withMessage('Deskripsi maksimal 500 karakter'),
];

const validateAppointment = [
  body('doctor_id').isInt().withMessage('ID dokter tidak valid'),
  body('hospital_id').isInt().withMessage('ID rumah sakit tidak valid'),
  body('appointment_date').isISO8601().withMessage('Format tanggal tidak valid'),
  body('purpose').optional().trim().isLength({ max: 500 }).withMessage('Tujuan maksimal 500 karakter'),
  body('notes').optional().trim().isLength({ max: 500 }).withMessage('Catatan maksimal 500 karakter'),
];

const validateBloodStock = [
  body('hospital_id').isInt().withMessage('ID rumah sakit tidak valid'),
  body('blood_type').isIn(['A', 'B', 'AB', 'O']).withMessage('Golongan darah tidak valid'),
  body('rhesus').isIn(['+', '-']).withMessage('Rhesus tidak valid'),
  body('quantity').isInt({ min: 0 }).withMessage('Jumlah harus angka positif'),
  body('minimum_stock').optional().isInt({ min: 0 }).withMessage('Stok minimal harus angka positif'),
];

const validateChangePassword = [
  body('currentPassword').notEmpty().withMessage('Password saat ini wajib diisi'),
  body('newPassword').isLength({ min: 6 }).withMessage('Password baru minimal 6 karakter'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.newPassword) {
      throw new Error('Konfirmasi password tidak cocok');
    }
    return true;
  }),
];

const validateForgotPassword = [
  body('email').isEmail().normalizeEmail().withMessage('Email tidak valid'),
];

const validateResetPassword = [
  body('password').isLength({ min: 6 }).withMessage('Password minimal 6 karakter'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Konfirmasi password tidak cocok');
    }
    return true;
  }),
];

const validateUpdateProfile = [
  body('full_name').optional().trim().notEmpty().withMessage('Nama lengkap tidak boleh kosong'),
  body('phone').optional().isMobilePhone('id-ID').withMessage('Nomor telepon tidak valid'),
  body('blood_type').optional().isIn(['A', 'B', 'AB', 'O']).withMessage('Golongan darah tidak valid'),
  body('rhesus').optional().isIn(['+', '-']).withMessage('Rhesus tidak valid'),
  body('weight').optional().isFloat({ min: 30, max: 300 }).withMessage('Berat badan harus antara 30-300 kg'),
  body('height').optional().isFloat({ min: 100, max: 250 }).withMessage('Tinggi badan harus antara 100-250 cm'),
];

const validateHospital = [
  body('name').notEmpty().trim().withMessage('Nama rumah sakit wajib diisi'),
  body('address').notEmpty().trim().withMessage('Alamat wajib diisi'),
  body('province').notEmpty().trim().withMessage('Provinsi wajib diisi'),
  body('city').notEmpty().trim().withMessage('Kota wajib diisi'),
  body('latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Latitude tidak valid'),
  body('longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Longitude tidak valid'),
  body('phone').optional().isMobilePhone('id-ID').withMessage('Nomor telepon tidak valid'),
  body('email').optional().isEmail().withMessage('Email tidak valid'),
];

const validateIdParam = [
  param('id').isInt().withMessage('ID tidak valid'),
];

const validatePagination = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page harus angka positif'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit harus antara 1-100'),
];

// Validation middleware
const validate = (validations) => {
  return async (req, res, next) => {
    await Promise.all(validations.map(validation => validation.run(req)));
    
    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }
    
    res.status(400).json({ 
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  };
};

module.exports = {
  validate,
  validateRegister,
  validateLogin,
  validateDonationRequest,
  validateAppointment,
  validateBloodStock,
  validateChangePassword,
  validateForgotPassword,
  validateResetPassword,
  validateUpdateProfile,
  validateHospital,
  validateIdParam,
  validatePagination
};