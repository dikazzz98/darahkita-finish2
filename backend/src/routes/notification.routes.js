const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { validate, validateIdParam, validatePagination } = require('../middleware/validationMiddleware');

router.use(authMiddleware);

// Notification routes
router.get('/', validatePagination, notificationController.getNotifications);
router.get('/:id', validateIdParam, notificationController.getNotificationById);
router.put('/:id/read', validateIdParam, notificationController.markAsRead);
router.put('/read-all', notificationController.markAllAsRead);
router.delete('/:id', validateIdParam, notificationController.deleteNotification);

module.exports = router;