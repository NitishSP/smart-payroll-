const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');
const Company = require('../models/Company');
const { asyncHandler } = require('../middleware/errorHandler');
const geolib = require('geolib');
const moment = require('moment');

// @desc    Clock In
// @route   POST /api/attendance/clock-in
// @access  Private/Employee
exports.clockIn = asyncHandler(async (req, res) => {
  const { latitude, longitude, address, device } = req.body;
  
  // Get employee
  const employee = await Employee.findOne({ userId: req.user.id });
  if (!employee) {
    return res.status(404).json({
      status: 'error',
      message: 'Employee not found'
    });
  }
  
  // Get company details for geofencing
  const company = await Company.findById(employee.companyId);
  
  // Check if already clocked in today
  const today = moment().startOf('day');
  const existingAttendance = await Attendance.findOne({
    employeeId: employee._id,
    date: {
      $gte: today.toDate(),
      $lt: moment(today).endOf('day').toDate()
    }
  });
  
  if (existingAttendance && existingAttendance.clockIn) {
    return res.status(400).json({
      status: 'error',
      message: 'You have already clocked in today',
      data: { attendance: existingAttendance }
    });
  }
  
  // Check geofencing
  let isWithinGeofence = false;
  if (company.officeLocations && company.officeLocations.length > 0 && latitude && longitude) {
    for (const location of company.officeLocations) {
      const distance = geolib.getDistance(
        { latitude, longitude },
        { 
          latitude: location.coordinates.latitude, 
          longitude: location.coordinates.longitude 
        }
      );
      
      if (distance <= (location.radius || 200)) {
        isWithinGeofence = true;
        break;
      }
    }
  } else {
    // If no geofencing configured, allow clock in
    isWithinGeofence = true;
  }
  
  // Calculate if late
  const clockInTime = new Date();
  const workStartTime = company.workingHours?.startTime || '09:00';
  const [startHour, startMinute] = workStartTime.split(':');
  const expectedStart = moment().set({ hour: parseInt(startHour), minute: parseInt(startMinute), second: 0 });
  
  const lateByMinutes = moment(clockInTime).diff(expectedStart, 'minutes');
  const isLate = lateByMinutes > (parseInt(process.env.LATE_MARK_THRESHOLD) || 15);
  
  // Create or update attendance
  const attendanceData = {
    employeeId: employee._id,
    companyId: employee.companyId,
    date: today.toDate(),
    clockIn: {
      time: clockInTime,
      location: latitude && longitude ? {
        type: 'Point',
        coordinates: [longitude, latitude]
      } : undefined,
      address,
      ipAddress: req.ip,
      device
    },
    status: 'present',
    isWithinGeofence,
    isLate,
    lateByMinutes: isLate ? lateByMinutes : 0
  };
  
  let attendance;
  if (existingAttendance) {
    attendance = await Attendance.findByIdAndUpdate(
      existingAttendance._id,
      attendanceData,
      { new: true }
    );
  } else {
    attendance = await Attendance.create(attendanceData);
  }
  
  res.status(200).json({
    status: 'success',
    message: isLate ? 'Clocked in (Late)' : 'Clocked in successfully',
    data: { attendance }
  });
});

// @desc    Clock Out
// @route   POST /api/attendance/clock-out
// @access  Private/Employee
exports.clockOut = asyncHandler(async (req, res) => {
  const { latitude, longitude, address, device } = req.body;
  
  // Get employee
  const employee = await Employee.findOne({ userId: req.user.id });
  if (!employee) {
    return res.status(404).json({
      status: 'error',
      message: 'Employee not found'
    });
  }
  
  // Find today's attendance
  const today = moment().startOf('day');
  const attendance = await Attendance.findOne({
    employeeId: employee._id,
    date: {
      $gte: today.toDate(),
      $lt: moment(today).endOf('day').toDate()
    }
  });
  
  if (!attendance) {
    return res.status(404).json({
      status: 'error',
      message: 'No clock-in record found for today'
    });
  }
  
  if (attendance.clockOut && attendance.clockOut.time) {
    return res.status(400).json({
      status: 'error',
      message: 'You have already clocked out today'
    });
  }
  
  // Update clock out
  attendance.clockOut = {
    time: new Date(),
    location: latitude && longitude ? {
      type: 'Point',
      coordinates: [longitude, latitude]
    } : undefined,
    address,
    ipAddress: req.ip,
    device
  };
  
  await attendance.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Clocked out successfully',
    data: { attendance }
  });
});

// @desc    Get my attendance
// @route   GET /api/attendance/my-attendance
// @access  Private/Employee
exports.getMyAttendance = asyncHandler(async (req, res) => {
  const { month, year, startDate, endDate } = req.query;
  
  const employee = await Employee.findOne({ userId: req.user.id });
  if (!employee) {
    return res.status(404).json({
      status: 'error',
      message: 'Employee not found'
    });
  }
  
  let query = { employeeId: employee._id };
  
  if (month && year) {
    const start = moment(`${year}-${month}-01`).startOf('month');
    const end = moment(start).endOf('month');
    query.date = { $gte: start.toDate(), $lte: end.toDate() };
  } else if (startDate && endDate) {
    query.date = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  } else {
    // Default: current month
    const start = moment().startOf('month');
    const end = moment().endOf('month');
    query.date = { $gte: start.toDate(), $lte: end.toDate() };
  }
  
  const attendance = await Attendance.find(query).sort({ date: -1 });
  
  // Calculate summary
  const summary = {
    totalDays: attendance.length,
    presentDays: attendance.filter(a => a.status === 'present').length,
    absentDays: attendance.filter(a => a.status === 'absent').length,
    halfDays: attendance.filter(a => a.status === 'half_day').length,
    leaveDays: attendance.filter(a => a.status === 'leave').length,
    lateMarks: attendance.filter(a => a.isLate).length,
    totalWorkingHours: attendance.reduce((sum, a) => sum + (a.workingHours || 0), 0),
    totalOvertimeHours: attendance.reduce((sum, a) => sum + (a.overtimeHours || 0), 0)
  };
  
  res.status(200).json({
    status: 'success',
    results: attendance.length,
    data: { attendance, summary }
  });
});

// @desc    Get attendance by employee
// @route   GET /api/attendance/employee/:employeeId
// @access  Private/Admin
exports.getAttendanceByEmployee = asyncHandler(async (req, res) => {
  const { month, year, startDate, endDate } = req.query;
  
  let query = { employeeId: req.params.employeeId };
  
  if (month && year) {
    const start = moment(`${year}-${month}-01`).startOf('month');
    const end = moment(start).endOf('month');
    query.date = { $gte: start.toDate(), $lte: end.toDate() };
  } else if (startDate && endDate) {
    query.date = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }
  
  const attendance = await Attendance.find(query)
    .populate('employeeId', 'personalInfo employeeCode')
    .sort({ date: -1 });
  
  res.status(200).json({
    status: 'success',
    results: attendance.length,
    data: { attendance }
  });
});

// @desc    Get all attendance (with filters)
// @route   GET /api/attendance
// @access  Private/Admin
exports.getAllAttendance = asyncHandler(async (req, res) => {
  const { companyId, date, status, page = 1, limit = 50 } = req.query;
  
  let query = {};
  
  if (companyId) query.companyId = companyId;
  if (status) query.status = status;
  if (date) {
    const selectedDate = moment(date).startOf('day');
    query.date = {
      $gte: selectedDate.toDate(),
      $lt: moment(selectedDate).endOf('day').toDate()
    };
  }
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const attendance = await Attendance.find(query)
    .populate('employeeId', 'personalInfo employeeCode employmentDetails.department')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ date: -1, 'clockIn.time': 1 });
  
  const total = await Attendance.countDocuments(query);
  
  res.status(200).json({
    status: 'success',
    results: attendance.length,
    data: {
      attendance,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    }
  });
});

// @desc    Mark manual attendance
// @route   POST /api/attendance/manual
// @access  Private/Admin
exports.markManualAttendance = asyncHandler(async (req, res) => {
  const { employeeId, date, status, clockInTime, clockOutTime, reason } = req.body;
  
  const attendance = await Attendance.create({
    employeeId,
    companyId: req.user.companyId,
    date: new Date(date),
    status,
    clockIn: clockInTime ? { time: new Date(clockInTime) } : undefined,
    clockOut: clockOutTime ? { time: new Date(clockOutTime) } : undefined,
    isManual: true,
    manualEntryBy: req.user.id,
    manualEntryReason: reason,
    approvalStatus: 'approved'
  });
  
  res.status(201).json({
    status: 'success',
    message: 'Manual attendance marked successfully',
    data: { attendance }
  });
});

// @desc    Update attendance
// @route   PUT /api/attendance/:id
// @access  Private/Admin
exports.updateAttendance = asyncHandler(async (req, res) => {
  const attendance = await Attendance.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  
  if (!attendance) {
    return res.status(404).json({
      status: 'error',
      message: 'Attendance record not found'
    });
  }
  
  res.status(200).json({
    status: 'success',
    message: 'Attendance updated successfully',
    data: { attendance }
  });
});

// @desc    Get attendance summary
// @route   GET /api/attendance/summary
// @access  Private/Admin
exports.getAttendanceSummary = asyncHandler(async (req, res) => {
  const { companyId, month, year } = req.query;
  
  const start = moment(`${year}-${month}-01`).startOf('month');
  const end = moment(start).endOf('month');
  
  const summary = await Attendance.aggregate([
    {
      $match: {
        companyId: mongoose.Types.ObjectId(companyId),
        date: { $gte: start.toDate(), $lte: end.toDate() }
      }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
  
  res.status(200).json({
    status: 'success',
    data: { summary }
  });
});

// @desc    Add break
// @route   POST /api/attendance/break
// @access  Private/Employee
exports.addBreak = asyncHandler(async (req, res) => {
  const { type, breakStart, breakEnd } = req.body;
  
  const employee = await Employee.findOne({ userId: req.user.id });
  const today = moment().startOf('day');
  
  const attendance = await Attendance.findOne({
    employeeId: employee._id,
    date: {
      $gte: today.toDate(),
      $lt: moment(today).endOf('day').toDate()
    }
  });
  
  if (!attendance) {
    return res.status(404).json({
      status: 'error',
      message: 'Please clock in first'
    });
  }
  
  const duration = moment(breakEnd).diff(moment(breakStart), 'minutes');
  
  attendance.breaks.push({
    type,
    breakStart: new Date(breakStart),
    breakEnd: new Date(breakEnd),
    duration
  });
  
  attendance.totalBreakTime = (attendance.totalBreakTime || 0) + duration;
  
  await attendance.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Break added successfully',
    data: { attendance }
  });
});
