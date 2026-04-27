const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');
const { validate, validateDonationRequest, validateIdParam, validatePagination } = require('../middleware/validationMiddleware');

router.use(authMiddleware);

// Request routes
router.post('/', authorize('pasien'), validateDonationRequest, requestController.createRequest);
router.get('/', validatePagination, requestController.getAllRequests);
router.get('/nearby', authorize('pendonor'), requestController.getNearbyRequests);
router.get('/my-responses', authorize('pendonor'), requestController.getMyResponses);
router.get('/:id', validateIdParam, requestController.getRequestById);
router.put('/:id/status', authorize('pasien', 'pmi'), requestController.updateRequestStatus);
router.post('/:request_id/respond', authorize('pendonor'), requestController.respondToRequest);

module.exports = router;