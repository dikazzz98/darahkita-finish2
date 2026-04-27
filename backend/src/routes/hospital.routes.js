const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/hospitalController');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');
const { validate, validateHospital, validateIdParam, validatePagination } = require('../middleware/validationMiddleware');

router.use(authMiddleware);

// Hospital routes (accessible by authenticated users)
router.get('/', validatePagination, hospitalController.getAllHospitals);
router.post('/nearest', hospitalController.getNearestHospitals);
router.get('/search', hospitalController.searchHospitals);
router.get('/:id', validateIdParam, hospitalController.getHospitalById);
router.get('/:id/statistics', validateIdParam, hospitalController.getHospitalStatistics);

// PMI only routes
router.post('/', authorize('pmi'), validateHospital, hospitalController.createHospital);
router.put('/:id', authorize('pmi'), validateHospital, hospitalController.updateHospital);
router.delete('/:id', authorize('pmi'), hospitalController.deleteHospital);

module.exports = router;