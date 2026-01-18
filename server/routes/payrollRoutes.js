const express = require('express');
const router = express.Router();
const payrollController = require('../controllers/payrollController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);

router.get('/my-payslips', payrollController.getMyPayslips);

router.use(restrictTo('admin', 'accountant'));

router.post('/generate', payrollController.generatePayroll);
router.post('/bulk-generate', payrollController.bulkGeneratePayroll);
router.get('/', payrollController.getAllPayrolls);
router.get('/summary', payrollController.getPayrollSummary);
router.put('/:id/approve', payrollController.approvePayroll);
// Generate and send payslip via email
router.post('/:id/generate-payslip', payrollController.generateAndSendPayslip);

// Download payslip PDF
router.get('/:id/download-payslip', payrollController.downloadPayslip);

module.exports = router;
