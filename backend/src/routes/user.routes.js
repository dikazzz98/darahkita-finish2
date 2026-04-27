const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');
const { validate, validateUpdateProfile, validateIdParam, validatePagination } = require('../middleware/validationMiddleware');
const { uploadSingle } = require('../middleware/uploadMiddleware');

// All user routes require authentication
router.use(authMiddleware);

// Profile routes
router.get('/profile', userController.getProfile);
router.put('/profile', validateUpdateProfile, userController.updateProfile);
router.post('/profile/photo', uploadSingle('photo'), userController.uploadPhoto);
router.get('/stats', userController.getUserStats);
router.get('/settings', userController.getUserSettings);
router.put('/settings', userController.updateUserSettings);

// Public user info (for chat, etc.)
router.get('/:id', validateIdParam, userController.getUserById);

// Admin/PMI only routes
router.get('/', authorize('pmi'), validatePagination, userController.getAllUsers);
router.put('/:userId/verify', authorize('pmi'), userController.verifyUser);
router.put('/:userId/toggle-status', authorize('pmi'), userController.toggleUserStatus);

module.exports = router;