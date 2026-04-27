const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');
const { validate, validateAppointment, validateIdParam, validatePagination } = require('../middleware/validationMiddleware');

router.use(authMiddleware);

// Public appointment routes
router.get('/available-slots', appointmentController.getAvailableSlots);

// Patient routes
router.post('/', authorize('pasien'), validateAppointment, appointmentController.createAppointment);
router.put('/:id/reschedule', authorize('pasien'), appointmentController.rescheduleAppointment);

// General appointment routes
router.get('/', validatePagination, appointmentController.getAppointments);
router.get('/:id', validateIdParam, appointmentController.getAppointmentById);
router.put('/:id/status', appointmentController.updateAppointmentStatus);
router.delete('/:id', authorize('pasien'), appointmentController.cancelAppointment);

module.exports = router;