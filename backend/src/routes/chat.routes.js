const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { validate, validateIdParam, validatePagination } = require('../middleware/validationMiddleware');

router.use(authMiddleware);

// Chat routes
router.get('/conversations', validatePagination, chatController.getConversations);
router.get('/unread-count', chatController.getUnreadCount);
router.get('/messages/:userId', validateIdParam, chatController.getMessages);
router.post('/messages/:userId', validateIdParam, chatController.sendMessage);
router.put('/messages/:messageId/read', chatController.markAsRead);
router.delete('/messages/:messageId', chatController.deleteMessage);

module.exports = router;