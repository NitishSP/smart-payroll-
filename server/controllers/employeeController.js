const Employee = require('../models/Employee');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');
const { sendWelcomeEmail } = require('../utils/emailService');

// @desc    Create new employee (onboarding)
// @route   POST /api/employees
// @access  Private/Admin
exports.createEmployee = asyncHandler(async (req, res) => {
  const employeeData = req.body;
  
  // Generate employee code if not provided
  if (!employeeData.employeeCode) {
    const count = await Employee.countDocuments({ companyId: employeeData.companyId });
    employeeData.employeeCode = `EMP${String(count + 1).padStart(5, '0')}`;
  }
  
  // Create employee
  const employee = await Employee.create(employeeData);
  
  // Create user account if email is provided
  if (req.body.createUserAccount && req.body.email) {
    const tempPassword = Math.random().toString(36).substring(2, 10);
    
    const user = await User.create({
      email: req.body.email,
      password: tempPassword,
      role: 'employee',
      employeeId: employee._id,
      companyId: employee.companyId
    });
    
    // Update employee with userId
    employee.userId = user._id;
    await employee.save();
    
    // Send welcome email
    await sendWelcomeEmail(employee, { email: req.body.email, password: tempPassword });
  }
  
  res.status(201).json({
    status: 'success',
    message: 'Employee created successfully',
    data: { employee }
  });
});

// @desc    Get all employees
// @route   GET /api/employees
// @access  Private
exports.getAllEmployees = asyncHandler(async (req, res) => {
  const { companyId, department, designation, status, search, page = 1, limit = 10 } = req.query;
  
  // Build query
  let query = {};
  
  if (companyId) query.companyId = companyId;
  if (department) query['employmentDetails.department'] = department;
  if (designation) query['employmentDetails.designation'] = designation;
  if (status) query.status = status;
  
  // Search by name or employee code
  if (search) {
    query.$or = [
      { employeeCode: { $regex: search, $options: 'i' } },
      { 'personalInfo.firstName': { $regex: search, $options: 'i' } },
      { 'personalInfo.lastName': { $regex: search, $options: 'i' } }
    ];
  }
  
  // Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const employees = await Employee.find(query)
    .populate('userId', 'email role isActive')
    .populate('companyId', 'name code')
    .populate('employmentDetails.reportingManager', 'personalInfo.firstName personalInfo.lastName employeeCode')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });
  
  const total = await Employee.countDocuments(query);
  
  res.status(200).json({
    status: 'success',
    results: employees.length,
    data: {
      employees,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    }
  });
});

// @desc    Get employee by ID
// @route   GET /api/employees/:id
// @access  Private
exports.getEmployeeById = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id)
    .populate('userId', 'email role isActive lastLogin')
    .populate('companyId')
    .populate('employmentDetails.reportingManager', 'personalInfo.firstName personalInfo.lastName employeeCode');
  
  if (!employee) {
    return res.status(404).json({
      status: 'error',
      message: 'Employee not found'
    });
  }
  
  res.status(200).json({
    status: 'success',
    data: { employee }
  });
});

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private/Admin
exports.updateEmployee = asyncHandler(async (req, res) => {
  let employee = await Employee.findById(req.params.id);
  
  if (!employee) {
    return res.status(404).json({
      status: 'error',
      message: 'Employee not found'
    });
  }
  
  employee = await Employee.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  
  res.status(200).json({
    status: 'success',
    message: 'Employee updated successfully',
    data: { employee }
  });
});

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private/Admin
exports.deleteEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  
  if (!employee) {
    return res.status(404).json({
      status: 'error',
      message: 'Employee not found'
    });
  }
  
  // Soft delete - change status to inactive
  employee.status = 'inactive';
  await employee.save();
  
  // Also deactivate user account
  if (employee.userId) {
    await User.findByIdAndUpdate(employee.userId, { isActive: false });
  }
  
  res.status(200).json({
    status: 'success',
    message: 'Employee deleted successfully'
  });
});

// @desc    Get employee profile (for logged-in employee)
// @route   GET /api/employees/profile/me
// @access  Private/Employee
exports.getMyProfile = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({ userId: req.user.id })
    .populate('userId', 'email role isActive')
    .populate('companyId')
    .populate('employmentDetails.reportingManager', 'personalInfo.firstName personalInfo.lastName employeeCode');
  
  if (!employee) {
    return res.status(404).json({
      status: 'error',
      message: 'Employee profile not found'
    });
  }
  
  res.status(200).json({
    status: 'success',
    data: { employee }
  });
});

// @desc    Update employee profile (for logged-in employee)
// @route   PUT /api/employees/profile/me
// @access  Private/Employee
exports.updateMyProfile = asyncHandler(async (req, res) => {
  // Restrict fields that employees can update
  const allowedFields = {
    'contactInfo.phone': req.body.phone,
    'contactInfo.alternatePhone': req.body.alternatePhone,
    'contactInfo.personalEmail': req.body.personalEmail,
    'contactInfo.emergencyContact': req.body.emergencyContact,
    'address.current': req.body.currentAddress,
    'address.permanent': req.body.permanentAddress,
    profilePicture: req.body.profilePicture
  };
  
  // Remove undefined fields
  Object.keys(allowedFields).forEach(key => 
    allowedFields[key] === undefined && delete allowedFields[key]
  );
  
  const employee = await Employee.findOneAndUpdate(
    { userId: req.user.id },
    allowedFields,
    { new: true, runValidators: true }
  );
  
  if (!employee) {
    return res.status(404).json({
      status: 'error',
      message: 'Employee profile not found'
    });
  }
  
  res.status(200).json({
    status: 'success',
    message: 'Profile updated successfully',
    data: { employee }
  });
});

// @desc    Upload employee document
// @route   POST /api/employees/:id/documents
// @access  Private
exports.uploadDocument = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  
  if (!employee) {
    return res.status(404).json({
      status: 'error',
      message: 'Employee not found'
    });
  }
  
  if (!req.file) {
    return res.status(400).json({
      status: 'error',
      message: 'Please upload a file'
    });
  }
  
  // Add document to employee
  employee.documents.push({
    type: req.body.documentType,
    fileName: req.file.filename,
    filePath: req.file.path
  });
  
  await employee.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Document uploaded successfully',
    data: { employee }
  });
});

// @desc    Get employees by department
// @route   GET /api/employees/department/:department
// @access  Private
exports.getEmployeesByDepartment = asyncHandler(async (req, res) => {
  const employees = await Employee.find({
    'employmentDetails.department': req.params.department,
    status: 'active'
  }).select('personalInfo employeeCode employmentDetails.designation');
  
  res.status(200).json({
    status: 'success',
    results: employees.length,
    data: { employees }
  });
});

// @desc    Get employee statistics
// @route   GET /api/employees/stats
// @access  Private/Admin
exports.getEmployeeStats = asyncHandler(async (req, res) => {
  const { companyId } = req.query;
  
  const query = companyId ? { companyId } : {};
  
  const stats = await Employee.aggregate([
    { $match: query },
    {
      $facet: {
        totalEmployees: [{ $count: 'count' }],
        activeEmployees: [
          { $match: { status: 'active' } },
          { $count: 'count' }
        ],
        byDepartment: [
          {
            $group: {
              _id: '$employmentDetails.department',
              count: { $sum: 1 }
            }
          }
        ],
        byEmploymentType: [
          {
            $group: {
              _id: '$employmentDetails.employmentType',
              count: { $sum: 1 }
            }
          }
        ],
        byGender: [
          {
            $group: {
              _id: '$personalInfo.gender',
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
