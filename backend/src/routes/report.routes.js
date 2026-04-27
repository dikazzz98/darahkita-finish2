const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');

// All report routes require authentication and PMI role
router.use(authMiddleware);
router.use(authorize('pmi'));

// Report routes
router.get('/donors', reportController.generateDonorReport);
router.get('/requests', reportController.generateRequestReport);
router.get('/blood-stock', reportController.generateBloodStockReport);
router.get('/hospitals', reportController.generateHospitalReport);
router.get('/export/:type', reportController.exportReport);

module.exports = router;