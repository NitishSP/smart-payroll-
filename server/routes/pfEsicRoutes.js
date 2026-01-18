const express = require('express');
const router = express.Router();
const pfEsicController = require('../controllers/pfEsicController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);
router.use(restrictTo('admin', 'accountant'));

router.post('/generate', pfEsicController.generatePfEsicRecord);
router.get('/', pfEsicController.getAllPfEsicRecords);
router.post('/:id/generate-ecr', pfEsicController.generateECRFile);
router.put('/:id/challan', pfEsicController.updateChallanDetails);
router.post('/:id/validate-uan', pfEsicController.validateUANNumbers);

module.exports = router;
