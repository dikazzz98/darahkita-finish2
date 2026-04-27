const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');
const { validate, validateIdParam, validatePagination } = require('../middleware/validationMiddleware');

// All doctor routes require authentication
router.use(authMiddleware);

// Public doctor routes (for all authenticated users)
router.get('/', validatePagination, doctorController.getAllDoctors);
router.get('/:id', validateIdParam, doctorController.getDoctorById);
router.get('/:id/schedule', validateIdParam, doctorController.getDoctorSchedule);

// Doctor-only routes
router.put('/schedule', authorize('dokter'), doctorController.updateSchedule);
router.get('/:id/patients', authorize('dokter'), doctorController.getDoctorPatients);
router.get('/appointments/upcoming', authorize('dokter'), doctorController.getUpcomingAppointments);

module.exports = router;