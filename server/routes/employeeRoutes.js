const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { protect, restrictTo, checkEmployeeAccess } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');

// Public routes (for admin)
router.use(protect);

router.route('/')
  .get(employeeController.getAllEmployees)
  .post(restrictTo('admin', 'accountant'), employeeController.createEmployee);

router.get('/profile/me', employeeController.getMyProfile);
router.put('/profile/me', employeeController.updateMyProfile);
router.get('/stats', restrictTo('admin', 'accountant'), employeeController.getEmployeeStats);
router.get('/department/:department', employeeController.getEmployeesByDepartment);

router.route('/:id')
  .get(checkEmployeeAccess, employeeController.getEmployeeById)
  .put(restrictTo('admin', 'accountant'), employeeController.updateEmployee)
  .delete(restrictTo('admin'), employeeController.deleteEmployee);

router.post('/:id/documents', uploadSingle('document'), employeeController.uploadDocument);

module.exports = router;
