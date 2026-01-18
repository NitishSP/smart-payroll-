const PfEsicRecord = require('../models/PfEsicRecord');
const Employee = require('../models/Employee');
const Payroll = require('../models/Payroll');
const { asyncHandler } = require('../middleware/errorHandler');
const { createObjectCsvWriter } = require('csv-writer');
const moment = require('moment');
const path = require('path');
const fs = require('fs');

// @desc    Generate PF/ESIC record
// @route   POST /api/pf-esic/generate
// @access  Private/Admin/Accountant
exports.generatePfEsicRecord = asyncHandler(async (req, res) => {
  const { month, year, type } = req.body;
  
  // Extract companyId from authenticated user's token
  const companyId = req.user.companyId;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  // Validate required fields
  if (!month || !year || !type) {
    return res.status(400).json({
      status: 'error',
      message: 'Month, year, and type are required'
    });
  }
  
  // Check if record already exists
  const existing = await PfEsicRecord.findOne({ companyId, month, year, type });
  if (existing) {
    return res.status(400).json({
      status: 'error',
      message: 'PF/ESIC record for this period already exists'
    });
  }
  
  // Get all payrolls for the period
  const payrolls = await Payroll.find({
    companyId,
    month,
    year,
    status: { $in: ['approved', 'processed', 'paid'] }
  }).populate('employeeId');
  
  const employeeRecords = [];
  
  for (const payroll of payrolls) {
    const employee = payroll.employeeId;
    
    const record = {
      employeeId: employee._id,
      employeeCode: employee.employeeCode,
      employeeName: `${employee.personalInfo.firstName} ${employee.personalInfo.lastName}`,
      uanNumber: employee.pfDetails.uanNumber,
      pfNumber: employee.pfDetails.pfNumber,
      esicNumber: employee.esicDetails.esicNumber,
      workingDays: payroll.attendanceSummary.presentDays,
      pfApplicable: employee.pfDetails.pfApplicable,
      esicApplicable: employee.esicDetails.esicApplicable
    };
    
    // PF calculations
    if (employee.pfDetails.pfApplicable && (type === 'PF' || type === 'BOTH')) {
      record.pfWages = payroll.earnings.basic;
      record.pfEmployeeContribution = payroll.deductions.pfEmployee;
      record.pfEmployerContribution = payroll.employerContributions.pfEmployer;
      record.pfTotal = record.pfEmployeeContribution + record.pfEmployerContribution;
    }
    
    // ESIC calculations
    if (employee.esicDetails.esicApplicable && (type === 'ESIC' || type === 'BOTH')) {
      record.esicWages = payroll.grossEarnings;
      record.esicEmployeeContribution = payroll.deductions.esicEmployee;
      record.esicEmployerContribution = payroll.employerContributions.esicEmployer;
      record.esicTotal = record.esicEmployeeContribution + record.esicEmployerContribution;
    }
    
    employeeRecords.push(record);
  }
  
  // Set due date (15th of next month)
  const dueDate = moment(`${year}-${month}-01`).add(1, 'month').date(15);
  
  const pfEsicRecord = await PfEsicRecord.create({
    companyId,
    month,
    year,
    type,
    employeeRecords,
    dueDate: dueDate.toDate(),
    status: 'draft'
  });
  
  res.status(201).json({
    status: 'success',
    message: 'PF/ESIC record generated successfully',
    data: { pfEsicRecord }
  });
});

// @desc    Generate ECR file
// @route   POST /api/pf-esic/:id/generate-ecr
// @access  Private/Admin/Accountant
exports.generateECRFile = asyncHandler(async (req, res) => {
  const pfEsicRecord = await PfEsicRecord.findById(req.params.id).populate('companyId');
  
  if (!pfEsicRecord) {
    return res.status(404).json({
      status: 'error',
      message: 'PF/ESIC record not found'
    });
  }
  
  const ecrDir = 'uploads/ecr-files';
  if (!fs.existsSync(ecrDir)) {
    fs.mkdirSync(ecrDir, { recursive: true });
  }
  
  const fileName = `ECR_${pfEsicRecord.type}_${pfEsicRecord.month}_${pfEsicRecord.year}.csv`;
  const filePath = path.join(ecrDir, fileName);
  
  // Prepare CSV data
  let csvRecords = [];
  
  if (pfEsicRecord.type === 'PF' || pfEsicRecord.type === 'BOTH') {
    csvRecords = pfEsicRecord.employeeRecords
      .filter(rec => rec.pfApplicable)
      .map(rec => ({
        'UAN': rec.uanNumber || '',
        'Member Name': rec.employeeName,
        'Wages': rec.pfWages || 0,
        'Employee Share': rec.pfEmployeeContribution || 0,
        'Employer Share': rec.pfEmployerContribution || 0,
        'Total': rec.pfTotal || 0
      }));
  }
  
  // Create CSV file
  const csvWriter = createObjectCsvWriter({
    path: filePath,
    header: [
      { id: 'UAN', title: 'UAN' },
      { id: 'Member Name', title: 'Member Name' },
      { id: 'Wages', title: 'Wages' },
      { id: 'Employee Share', title: 'Employee Share' },
      { id: 'Employer Share', title: 'Employer Share' },
      { id: 'Total', title: 'Total' }
    ]
  });
  
  await csvWriter.writeRecords(csvRecords);
  
  // Update record
  pfEsicRecord.ecrGenerated = true;
  pfEsicRecord.ecrFilePath = filePath;
  pfEsicRecord.ecrGeneratedDate = new Date();
  pfEsicRecord.ecrGeneratedBy = req.user.id;
  pfEsicRecord.status = 'generated';
  
  await pfEsicRecord.save();
  
  res.status(200).json({
    status: 'success',
    message: 'ECR file generated successfully',
    data: {
      pfEsicRecord,
      downloadPath: `/uploads/ecr-files/${fileName}`
    }
  });
});

// @desc    Get all PF/ESIC records
// @route   GET /api/pf-esic
// @access  Private
exports.getAllPfEsicRecords = asyncHandler(async (req, res) => {
  const { companyId, type, status, page = 1, limit = 20 } = req.query;
  
  let query = {};
  if (companyId) query.companyId = companyId;
  if (type) query.type = type;
  if (status) query.status = status;
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const records = await PfEsicRecord.find(query)
    .populate('companyId', 'name code')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ year: -1, month: -1 });
  
  const total = await PfEsicRecord.countDocuments(query);
  
  res.status(200).json({
    status: 'success',
    results: records.length,
    data: {
      records,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    }
  });
});

// @desc    Update challan details
// @route   PUT /api/pf-esic/:id/challan
// @access  Private/Admin/Accountant
exports.updateChallanDetails = asyncHandler(async (req, res) => {
  const { challanNumber, challanDate, paymentDate, paymentMode, bankName, transactionId, amountPaid } = req.body;
  
  const pfEsicRecord = await PfEsicRecord.findById(req.params.id);
  
  if (!pfEsicRecord) {
    return res.status(404).json({
      status: 'error',
      message: 'Record not found'
    });
  }
  
  pfEsicRecord.challan = {
    challanNumber,
    challanDate,
    paymentDate,
    paymentMode,
    bankName,
    transactionId,
    amountPaid
  };
  
  pfEsicRecord.status = 'paid';
  
  await pfEsicRecord.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Challan details updated successfully',
    data: { pfEsicRecord }
  });
});

// @desc    Validate UAN numbers
// @route   POST /api/pf-esic/:id/validate-uan
// @access  Private/Admin
exports.validateUANNumbers = asyncHandler(async (req, res) => {
  const pfEsicRecord = await PfEsicRecord.findById(req.params.id);
  
  if (!pfEsicRecord) {
    return res.status(404).json({
      status: 'error',
      message: 'Record not found'
    });
  }
  
  // Basic validation (in production, this would call EPFO API)
  pfEsicRecord.employeeRecords.forEach(record => {
    const errors = [];
    
    if (record.pfApplicable) {
      if (!record.uanNumber || record.uanNumber.length !== 12) {
        errors.push('Invalid UAN number format');
      }
    }
    
    record.uanValidated = errors.length === 0;
    record.validationDate = new Date();
    record.validationErrors = errors;
  });
  
  await pfEsicRecord.save();
  
  res.status(200).json({
    status: 'success',
    message: 'UAN validation completed',
    data: { pfEsicRecord }
  });
});
