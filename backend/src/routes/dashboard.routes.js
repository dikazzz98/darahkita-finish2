const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { validatePagination } = require('../middleware/validationMiddleware');

router.use(authMiddleware);

// Dashboard routes
router.get('/stats', dashboardController.getDashboardStats);
router.get('/recent-activities', validatePagination, dashboardController.getRecentActivities);
router.get('/charts', dashboardController.getChartData);
router.get('/notifications/recent', validatePagination, dashboardController.getRecentNotifications);

module.exports = router;