const express = require('express');
const router = express.Router();
const bloodStockController = require('../controllers/bloodStockController');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');
const { validate, validateBloodStock, validateIdParam, validatePagination } = require('../middleware/validationMiddleware');

router.use(authMiddleware);

// Blood stock routes (accessible by authenticated users)
router.get('/', validatePagination, bloodStockController.getBloodStock);
router.get('/statistics', bloodStockController.getBloodStockStatistics);
router.get('/critical', bloodStockController.getCriticalStock);
router.get('/hospital/:hospital_id', bloodStockController.getStockByHospital);
router.get('/:id/history', validateIdParam, bloodStockController.getBloodStockHistory);

// PMI only routes
router.post('/', authorize('pmi'), validateBloodStock, bloodStockController.addBloodStock);
router.put('/:id', authorize('pmi'), validateBloodStock, bloodStockController.updateBloodStock);
router.delete('/:id', authorize('pmi'), bloodStockController.deleteBloodStock);

module.exports = router;