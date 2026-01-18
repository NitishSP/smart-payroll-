const express = require('express');
const router = express.Router();
const {
  getSettings,
  getAllSettings,
  updatePfEsicSettings,
  updateSalaryComponentSettings,
  updateTaxSettings,
  updateAttendanceSettings,
  updateLeaveSettings,
  updatePayrollSettings,
  updateBonusSettings,
  updateNotificationSettings,
  updateComplianceSettings,
  updateAllSettings,
  getChangeHistory,
  resetToDefault
} = require('../controllers/settingsController');
const { protect,restrictTo } = require('../middleware/auth');

// All routes require authentication
router.use(protect);
router.use(restrictTo('admin'));

// Get settings (accessible to all authenticated users for reading)
router.get('/', getSettings);
router.get('/all', getAllSettings);
router.get('/history', getChangeHistory);

// Update settings (admin only)
router.put('/', updateAllSettings);
router.put('/pf-esic', updatePfEsicSettings);
router.put('/salary-components', updateSalaryComponentSettings);
router.put('/tax', updateTaxSettings);
router.put('/attendance', updateAttendanceSettings);
router.put('/leave', updateLeaveSettings);
router.put('/payroll', updatePayrollSettings);
router.put('/bonus', updateBonusSettings);
router.put('/notifications', updateNotificationSettings);
router.put('/compliance', updateComplianceSettings);

// Reset to default (admin only)
router.post('/reset', resetToDefault);

module.exports = router;
