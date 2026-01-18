const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);

router.post('/check-in', attendanceController.clockIn);
router.post('/check-out', attendanceController.clockOut);
router.get('/my-attendance', attendanceController.getMyAttendance);
router.post('/break', attendanceController.addBreak);

router.get('/', restrictTo('admin', 'accountant'), attendanceController.getAllAttendance);
router.post('/manual', restrictTo('admin', 'accountant'), attendanceController.markManualAttendance);
router.get('/summary', restrictTo('admin', 'accountant'), attendanceController.getAttendanceSummary);
router.get('/employee/:employeeId', restrictTo('admin', 'accountant'), attendanceController.getAttendanceByEmployee);
router.put('/:id', restrictTo('admin', 'accountant'), attendanceController.updateAttendance);

module.exports = router;
