const Leave = require('../models/Leave');
const Employee = require('../models/Employee');
const { asyncHandler } = require('../middleware/errorHandler');
const { sendLeaveStatusEmail } = require('../utils/emailService');
const moment = require('moment');

// @desc    Apply for leave
// @route   POST /api/leaves
// @access  Private/Employee
exports.applyLeave = asyncHandler(async (req, res) => {
  const { leaveType, startDate, endDate, isHalfDay, halfDaySession, reason, contactDuringLeave } = req.body;
  
  const employee = await Employee.findOne({ userId: req.user.id });
  if (!employee) {
    return res.status(404).json({
      status: 'error',
      message: 'Employee not found'
    });
  }
  
  // Calculate number of days
  const start = moment(startDate);
  const end = moment(endDate);
  let numberOfDays = end.diff(start, 'days') + 1;
  
  if (isHalfDay && numberOfDays === 1) {
    numberOfDays = 0.5;
  }
  
  // Check leave balance
  if (employee.leaveBalance[leaveType] < numberOfDays) {
    return res.status(400).json({
      status: 'error',
      message: `Insufficient ${leaveType} leave balance. Available: ${employee.leaveBalance[leaveType]} days`
    });
  }
  
  const leave = await Leave.create({
    employeeId: employee._id,
    companyId: employee.companyId,
    leaveType,
    startDate,
    endDate,
    numberOfDays,
    isHalfDay,
    halfDaySession,
    reason,
    contactDuringLeave
  });
  
  res.status(201).json({
    status: 'success',
    message: 'Leave application submitted successfully',
    data: { leave }
  });
});

// @desc    Get my leaves
// @route   GET /api/leaves/my-leaves
// @access  Private/Employee
exports.getMyLeaves = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({ userId: req.user.id });
  
  const leaves = await Leave.find({ employeeId: employee._id })
    .sort({ appliedDate: -1 });
  
  res.status(200).json({
    status: 'success',
    results: leaves.length,
    data: { leaves, leaveBalance: employee.leaveBalance }
  });
});

// @desc    Get all leaves
// @route   GET /api/leaves
// @access  Private/Admin
exports.getAllLeaves = asyncHandler(async (req, res) => {
  const { status, leaveType, companyId, page = 1, limit = 20 } = req.query;
  
  let query = {};
  if (status) query.status = status;
  if (leaveType) query.leaveType = leaveType;
  if (companyId) query.companyId = companyId;
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const leaves = await Leave.find(query)
    .populate('employeeId', 'personalInfo employeeCode employmentDetails.department')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ appliedDate: -1 });
  
  const total = await Leave.countDocuments(query);
  
  res.status(200).json({
    status: 'success',
    results: leaves.length,
    data: {
      leaves,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    }
  });
});

// @desc    Approve/Reject leave
// @route   PUT /api/leaves/:id/review
// @access  Private/Admin
exports.reviewLeave = asyncHandler(async (req, res) => {
  const { status, rejectionReason, comment } = req.body;
  
  const leave = await Leave.findById(req.params.id).populate('employeeId');
  
  if (!leave) {
    return res.status(404).json({
      status: 'error',
      message: 'Leave not found'
    });
  }
  
  if (leave.status !== 'pending') {
    return res.status(400).json({
      status: 'error',
      message: 'Leave has already been reviewed'
    });
  }
  
  leave.status = status;
  leave.reviewedBy = req.user.id;
  leave.reviewedDate = new Date();
  
  if (status === 'rejected') {
    leave.rejectionReason = rejectionReason;
  }
  
  if (comment) {
    leave.comments.push({
      commentBy: req.user.id,
      comment
    });
  }
  
  await leave.save();
  
  // Update employee leave balance
  if (status === 'approved') {
    const employee = await Employee.findById(leave.employeeId);
    employee.leaveBalance[leave.leaveType] -= leave.numberOfDays;
    await employee.save();
  }
  
  // Send notification email
  await sendLeaveStatusEmail(leave.employeeId, leave, status);
  
  res.status(200).json({
    status: 'success',
    message: `Leave ${status} successfully`,
    data: { leave }
  });
});

// @desc    Cancel leave
// @route   PUT /api/leaves/:id/cancel
// @access  Private/Employee
exports.cancelLeave = asyncHandler(async (req, res) => {
  const { cancellationReason } = req.body;
  
  const leave = await Leave.findById(req.params.id);
  
  if (!leave) {
    return res.status(404).json({
      status: 'error',
      message: 'Leave not found'
    });
  }
  
  if (leave.status === 'cancelled') {
    return res.status(400).json({
      status: 'error',
      message: 'Leave is already cancelled'
    });
  }
  
  const wasApproved = leave.status === 'approved';
  
  leave.status = 'cancelled';
  leave.cancelledBy = req.user.id;
  leave.cancellationDate = new Date();
  leave.cancellationReason = cancellationReason;
  
  await leave.save();
  
  // Restore leave balance if it was approved
  if (wasApproved) {
    const employee = await Employee.findById(leave.employeeId);
    employee.leaveBalance[leave.leaveType] += leave.numberOfDays;
    await employee.save();
  }
  
  res.status(200).json({
    status: 'success',
    message: 'Leave cancelled successfully',
    data: { leave }
  });
});

// @desc    Get leave statistics
// @route   GET /api/leaves/stats
// @access  Private/Admin
exports.getLeaveStats = asyncHandler(async (req, res) => {
  const { companyId, year } = req.query;
  
  const startDate = moment(`${year}-01-01`).startOf('year');
  const endDate = moment(startDate).endOf('year');
  
  const stats = await Leave.aggregate([
    {
      $match: {
        companyId: mongoose.Types.ObjectId(companyId),
        startDate: { $gte: startDate.toDate(), $lte: endDate.toDate() }
      }
    },
    {
      $facet: {
        byType: [
          {
            $group: {
              _id: '$leaveType',
              count: { $sum: 1 },
              totalDays: { $sum: '$numberOfDays' }
            }
          }
        ],
        byStatus: [
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 }
            }
          }
        ]
      }
    }
  ]);
  
  res.status(200).json({
    status: 'success',
    data: { stats: stats[0] }
  });
});
