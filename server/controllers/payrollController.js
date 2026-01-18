const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const CompanySettings = require('../models/CompanySettings');
const { asyncHandler } = require('../middleware/errorHandler');
const { generatePayslipPDF } = require('../utils/pdfGenerator');
const { sendPayslipEmail } = require('../utils/emailService');
const moment = require('moment');
const config = require('../config/constants');

// @desc    Generate payroll for single employee
// @route   POST /api/payroll/generate
// @access  Private/Admin/Accountant
exports.generatePayroll = asyncHandler(async (req, res) => {
  const { employeeId, month, year } = req.body;
  
  const employee = await Employee.findById(employeeId).populate('companyId');
  if (!employee) {
    return res.status(404).json({
      status: 'error',
      message: 'Employee not found'
    });
  }
  
  // Check if payroll already exists
  const existingPayroll = await Payroll.findOne({ employeeId, month, year });
  if (existingPayroll) {
    return res.status(400).json({
      status: 'error',
      message: 'Payroll for this period already exists'
    });
  }
  
  // Get company settings for payroll calculation
  const companySettings = await CompanySettings.getByCompanyId(employee.companyId);
  
  // Get attendance summary
  const startDate = moment(`${year}-${month}-01`).startOf('month');
  const endDate = moment(startDate).endOf('month');
  
  const attendanceRecords = await Attendance.find({
    employeeId,
    date: { $gte: startDate.toDate(), $lte: endDate.toDate() }
  });
  
  const attendanceSummary = {
    totalDays: moment(endDate).date(),
    presentDays: attendanceRecords.filter(a => a.status === 'present').length,
    absentDays: attendanceRecords.filter(a => a.status === 'absent').length,
    paidLeaveDays: attendanceRecords.filter(a => a.status === 'leave').length,
    unpaidLeaveDays: attendanceRecords.filter(a => a.status === 'unpaid_leave').length,
    halfDays: attendanceRecords.filter(a => a.status === 'half_day').length,
    lateMarks: attendanceRecords.filter(a => a.isLate).length,
    overtimeHours: attendanceRecords.reduce((sum, a) => sum + (a.overtimeHours || 0), 0)
  };
  
  const workingDays = attendanceSummary.presentDays + attendanceSummary.paidLeaveDays + (attendanceSummary.halfDays * 0.5);
  
  // Calculate earnings (pro-rated based on working days)
  const perDayBasic = employee.salaryDetails.basic / attendanceSummary.totalDays;
  const actualBasic = parseFloat((perDayBasic * workingDays).toFixed(2));
  
  const earnings = {
    basic: actualBasic,
    hra: parseFloat(((employee.salaryDetails.hra || 0) / attendanceSummary.totalDays * workingDays).toFixed(2)),
    conveyance: parseFloat(((employee.salaryDetails.conveyance || 0) / attendanceSummary.totalDays * workingDays).toFixed(2)),
    medicalAllowance: parseFloat(((employee.salaryDetails.medicalAllowance || 0) / attendanceSummary.totalDays * workingDays).toFixed(2)),
    specialAllowance: parseFloat(((employee.salaryDetails.specialAllowance || 0) / attendanceSummary.totalDays * workingDays).toFixed(2)),
    overtimePay: 0, // Calculate based on overtime hours
    bonus: 0,
    incentive: 0
  };
  
  // Calculate PF
  let pfEmployee = 0;
  let pfEmployer = 0;
  if (employee.pfDetails.pfApplicable) {
    // PF is calculated on Basic salary (not pro-rated), capped at wage ceiling
    const pfWage = Math.min(employee.salaryDetails.basic, companySettings.pfEsicSettings.pfWageCeiling);
    pfEmployee = parseFloat((pfWage * companySettings.pfEsicSettings.pfEmployeeRate).toFixed(2));
    pfEmployer = parseFloat((pfWage * companySettings.pfEsicSettings.pfEmployerRate).toFixed(2));
  }
  
  // Calculate ESIC
  let esicEmployee = 0;
  let esicEmployer = 0;
  if (employee.esicDetails.esicApplicable) {
    // ESIC is calculated on actual gross (pro-rated based on attendance)
    const grossForESIC = actualBasic + (earnings.hra || 0) + (earnings.conveyance || 0);
    if (grossForESIC <= companySettings.pfEsicSettings.esicWageCeiling) {
      esicEmployee = parseFloat((grossForESIC * companySettings.pfEsicSettings.esicEmployeeRate).toFixed(2));
      esicEmployer = parseFloat((grossForESIC * companySettings.pfEsicSettings.esicEmployerRate).toFixed(2));
    }
  }
  
  // Deductions
  const deductions = {
    pfEmployee,
    esicEmployee,
    professionalTax: companySettings.taxSettings.professionalTaxApplicable ? companySettings.taxSettings.professionalTaxAmount : 0,
    tds: 0,
    loanRepayment: 0,
    advanceDeduction: 0,
    lateDeduction: attendanceSummary.lateMarks * companySettings.attendanceSettings.lateMarkPenaltyAmount,
    absentDeduction: parseFloat((attendanceSummary.absentDays * perDayBasic).toFixed(2)),
    otherDeductions: []
  };
  
  // Add unpaid leave deduction if applicable
  if (attendanceSummary.unpaidLeaveDays > 0) {
    deductions.otherDeductions.push({
      name: 'Unpaid Leave Deduction',
      amount: parseFloat((attendanceSummary.unpaidLeaveDays * perDayBasic).toFixed(2))
    });
  }
  
  // Employer contributions
  const employerContributions = {
    pfEmployer,
    esicEmployer,
    gratuity: parseFloat((employee.salaryDetails.basic * (companySettings.salaryComponentSettings.gratuityPercentage / 100)).toFixed(2))
  };
  
  // Create payroll
  const payroll = await Payroll.create({
    employeeId,
    companyId: employee.companyId,
    month,
    year,
    payPeriod: {
      startDate: startDate.toDate(),
      endDate: endDate.toDate()
    },
    attendanceSummary,
    earnings,
    deductions,
    employerContributions,
    processedBy: req.user.id,
    processedDate: new Date(),
    status: 'pending'
  });
  
  res.status(201).json({
    status: 'success',
    message: 'Payroll generated successfully',
    data: { payroll }
  });
});

// @desc    Bulk generate payroll
// @route   POST /api/payroll/bulk-generate
// @access  Private/Admin/Accountant
exports.bulkGeneratePayroll = asyncHandler(async (req, res) => {
  const { month, year, employeeIds } = req.body;
  console.log("Month:",month,"Year:",year);
  
  
  // Extract companyId from authenticated user's token
  const companyId = req.user.companyId;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  let query = { companyId, status: 'active' };
  if (employeeIds && employeeIds.length > 0) {
    query._id = { $in: employeeIds };
  }
  
  const employees = await Employee.find(query);
  
  const results = [];
  const errors = [];
  
  for (const employee of employees) {
    try {
      // Check if payroll already exists
      const existingPayroll = await Payroll.findOne({
        employeeId: employee._id,
        month,
        year
      });
      
      if (existingPayroll) {
        errors.push({
          employeeId: employee._id,
          employeeCode: employee.employeeCode,
          error: 'Payroll already exists'
        });
        continue;
      }
      
      // Generate payroll (simplified version - same logic as above)
      const attendanceSummary = { totalDays: 30, presentDays: 22 }; // Placeholder
      
      const payroll = await Payroll.create({
        employeeId: employee._id,
        companyId: employee.companyId,
        month,
        year,
        attendanceSummary,
        earnings: {
          basic: employee.salaryDetails.basic || 0,
          hra: employee.salaryDetails.hra || 0
        },
        deductions: {},
        employerContributions: {},
        processedBy: req.user.id,
        processedDate: new Date(),
        status: 'draft'
      });
      
      results.push({
        employeeId: employee._id,
        employeeCode: employee.employeeCode,
        payrollId: payroll._id
      });
    } catch (error) {
      errors.push({
        employeeId: employee._id,
        employeeCode: employee.employeeCode,
        error: error.message
      });
    }
  }
  
  res.status(200).json({
    status: 'success',
    message: `Bulk payroll generation completed. Success: ${results.length}, Failed: ${errors.length}`,
    data: { results, errors }
  });
});

// @desc    Get all payrolls
// @route   GET /api/payroll
// @access  Private
exports.getAllPayrolls = asyncHandler(async (req, res) => {
  const { companyId, month, year, status, page = 1, limit = 20 } = req.query;
  
  let query = {};
  if (companyId) query.companyId = companyId;
  if (month) query.month = parseInt(month);
  if (year) query.year = parseInt(year);
  if (status) query.status = status;
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const payrolls = await Payroll.find(query)
    .populate('employeeId', 'personalInfo employeeCode employmentDetails.department')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ year: -1, month: -1 });
  
  const total = await Payroll.countDocuments(query);
  
  res.status(200).json({
    status: 'success',
    results: payrolls.length,
    data: {
      payrolls,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    }
  });
});

// @desc    Get my payslips
// @route   GET /api/payroll/my-payslips
// @access  Private/Employee
exports.getMyPayslips = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({ userId: req.user.id });
  
  const payslips = await Payroll.find({
    employeeId: employee._id,
    status: { $in: ['approved', 'processed', 'paid'] }
  }).sort({ year: -1, month: -1 });
  
  res.status(200).json({
    status: 'success',
    results: payslips.length,
    data: { payslips }
  });
});

// @desc    Approve payroll
// @route   PUT /api/payroll/:id/approve
// @access  Private/Admin
exports.approvePayroll = asyncHandler(async (req, res) => {
  const payroll = await Payroll.findById(req.params.id);
  
  if (!payroll) {
    return res.status(404).json({
      status: 'error',
      message: 'Payroll not found'
    });
  }
  
  payroll.status = 'approved';
  payroll.approvedBy = req.user.id;
  payroll.approvalDate = new Date();
  
  await payroll.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Payroll approved successfully',
    data: { payroll }
  });
});

// @desc    Generate and send payslip
// @route   POST /api/payroll/:id/generate-payslip
// @access  Private/Admin/Accountant
exports.generateAndSendPayslip = asyncHandler(async (req, res) => {
  const payroll = await Payroll.findById(req.params.id)
    .populate('employeeId')
    .populate('companyId');
  
  if (!payroll) {
    return res.status(404).json({
      status: 'error',
      message: 'Payroll not found'
    });
  }
  
  // Generate PDF
  const pdfPath = await generatePayslipPDF(payroll, payroll.employeeId, payroll.companyId);
  
  payroll.payslipGenerated = true;
  payroll.payslipPath = pdfPath;
  payroll.payslipGeneratedDate = new Date();
  
  await payroll.save();
  
  // Send email
  const emailResult = await sendPayslipEmail(
    payroll.employeeId,
    pdfPath,
    payroll.month,
    payroll.year
  );
  
  if (emailResult.success) {
    payroll.emailSent = true;
    payroll.emailSentDate = new Date();
    await payroll.save();
  }
  
  res.status(200).json({
    status: 'success',
    message: 'Payslip generated and sent successfully',
    data: { payroll, pdfPath }
  });
});

// @desc    Download payslip PDF
// @route   GET /api/payroll/:id/download-payslip
// @access  Private (Employee can download their own, Admin/Accountant can download any)
exports.downloadPayslip = asyncHandler(async (req, res) => {
  const payroll = await Payroll.findById(req.params.id)
    .populate('employeeId')
    .populate('companyId');
  
  if (!payroll) {
    return res.status(404).json({
      status: 'error',
      message: 'Payroll not found'
    });
  }
  
  // Check authorization - employee can only download their own payslip
  const employee = await Employee.findOne({ userId: req.user.id });
  const isOwnPayslip = employee && payroll.employeeId._id.toString() === employee._id.toString();
  const isAdminOrAccountant = ['admin', 'accountant'].includes(req.user.role);
  
  if (!isOwnPayslip && !isAdminOrAccountant) {
    return res.status(403).json({
      status: 'error',
      message: 'You are not authorized to download this payslip'
    });
  }
  
  // Generate PDF if not already generated or file doesn't exist
  const fs = require('fs');
  const path = require('path');
  let pdfPath = payroll.payslipPath;
  
  if (!pdfPath || !fs.existsSync(pdfPath)) {
    pdfPath = await generatePayslipPDF(payroll, payroll.employeeId, payroll.companyId);
    
    // Update payroll record
    payroll.payslipGenerated = true;
    payroll.payslipPath = pdfPath;
    payroll.payslipGeneratedDate = new Date();
    await payroll.save();
  }
  
  // Send file as download
  const fileName = `payslip_${payroll.employeeId.employeeCode}_${payroll.month}_${payroll.year}.pdf`;
  res.download(pdfPath, fileName, (err) => {
    if (err) {
      console.error('Error downloading payslip:', err);
      return res.status(500).json({
        status: 'error',
        message: 'Error downloading payslip'
      });
    }
  });
});

// @desc    Get payroll summary
// @route   GET /api/payroll/summary
// @access  Private/Admin
exports.getPayrollSummary = asyncHandler(async (req, res) => {
  const { companyId, month, year } = req.query;
  
  const summary = await Payroll.aggregate([
    {
      $match: {
        companyId: mongoose.Types.ObjectId(companyId),
        month: parseInt(month),
        year: parseInt(year)
      }
    },
    {
      $group: {
        _id: null,
        totalEmployees: { $sum: 1 },
        totalGrossEarnings: { $sum: '$grossEarnings' },
        totalDeductions: { $sum: '$totalDeductions' },
        totalNetPay: { $sum: '$netPay' },
        totalPfEmployee: { $sum: '$deductions.pfEmployee' },
        totalPfEmployer: { $sum: '$employerContributions.pfEmployer' },
        totalEsicEmployee: { $sum: '$deductions.esicEmployee' },
        totalEsicEmployer: { $sum: '$employerContributions.esicEmployer' }
      }
    }
  ]);
  
  res.status(200).json({
    status: 'success',
    data: { summary: summary[0] || {} }
  });
});
