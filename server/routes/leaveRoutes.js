const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);

router.post('/', leaveController.applyLeave);
router.get('/my-leaves', leaveController.getMyLeaves);
router.put('/:id/cancel', leaveController.cancelLeave);

router.get('/', restrictTo('admin', 'accountant'), leaveController.getAllLeaves);
router.put('/:id/review', restrictTo('admin', 'accountant'), leaveController.reviewLeave);
router.get('/stats', restrictTo('admin', 'accountant'), leaveController.getLeaveStats);

module.exports = router;
