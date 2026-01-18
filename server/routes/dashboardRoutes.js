const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');

router.use(protect);

// Dashboard Stats
router.get('/stats', restrictTo('admin', 'hr', 'accountant'), async (req, res) => {
  try {
    const totalEmployees = await Employee.countDocuments({ status: 'active' });
    const totalInactive = await Employee.countDocuments({ status: 'inactive' });
    
    // Get today's attendance
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayAttendance = await Attendance.countDocuments({
      date: { $gte: today },
      status: 'present'
    });

    // Calculate attendance percentage
    const attendancePercentage = totalEmployees > 0 
      ? ((todayAttendance / totalEmployees) * 100).toFixed(1)
      : 0;

    // Get this month's data
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthlyAttendance = await Attendance.countDocuments({
      date: { $gte: startOfMonth },
      status: 'present'
    });

    res.json({
      status: 'success',
      data: {
        totalEmployees,
        activeEmployees: totalEmployees,
        inactiveEmployees: totalInactive,
        todayAttendance,
        attendancePercentage: parseFloat(attendancePercentage),
        monthlyAttendance,
        pendingLeaves: 0, // Will be updated when leave module is connected
        payrollProcessed: 0, // Will be updated when payroll module is connected
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Department Stats
router.get('/department-stats', restrictTo('admin', 'hr', 'accountant'), async (req, res) => {
  try {
    const departmentStats = await Employee.aggregate([
      {
        $match: { status: 'active' }
      },
      {
        $group: {
          _id: '$employmentDetails.department',
          count: { $sum: 1 },
          averageSalary: { $avg: '$salaryDetails.grossSalary' }
        }
      },
      {
        $project: {
          department: '$_id',
          employeeCount: '$count',
          averageSalary: { $round: ['$averageSalary', 2] },
          _id: 0
        }
      },
      {
        $sort: { employeeCount: -1 }
      }
    ]);

    res.json({
      status: 'success',
      data: departmentStats
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Attendance Trends
router.get('/attendance-trends', restrictTo('admin', 'hr', 'accountant'), async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const attendanceTrends = await Attendance.aggregate([
      {
        $match: {
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$date' }
          },
          present: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] }
          },
          absent: {
            $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] }
          },
          halfDay: {
            $sum: { $cond: [{ $eq: ['$status', 'half_day'] }, 1, 0] }
          },
          late: {
            $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] }
          }
        }
      },
      {
        $project: {
          date: '$_id',
          present: 1,
          absent: 1,
          halfDay: 1,
          late: 1,
          _id: 0
        }
      },
      {
        $sort: { date: 1 }
      }
    ]);

    res.json({
      status: 'success',
      data: attendanceTrends
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Employee Dashboard
router.get('/employee', async (req, res) => {
  res.json({
    status: 'success',
    message: 'Employee dashboard data',
    data: {
      // Implement employee-specific dashboard stats
    }
  });
});

// Admin Dashboard
router.get('/admin', restrictTo('admin', 'accountant'), async (req, res) => {
  res.json({
    status: 'success',
    message: 'Admin dashboard data',
    data: {
      // Implement admin dashboard stats
    }
  });
});

module.exports = router;
