const CompanySettings = require('../models/CompanySettings');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Get company settings
// @route   GET /api/settings
// @access  Private/Admin
exports.getSettings = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  const settings = await CompanySettings.getByCompanyId(companyId);
  
  res.status(200).json({
    status: 'success',
    data: { settings }
  });
});

// @desc    Get all settings (flat structure)
// @route   GET /api/settings/all
// @access  Private/Admin
exports.getAllSettings = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  const settings = await CompanySettings.getByCompanyId(companyId);
  const allSettings = settings.getAllSettings();
  
  res.status(200).json({
    status: 'success',
    data: { settings: allSettings }
  });
});

// @desc    Update PF/ESIC settings
// @route   PUT /api/settings/pf-esic
// @access  Private/Admin
exports.updatePfEsicSettings = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  const { reason, ...settingsData } = req.body;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  const settings = await CompanySettings.getByCompanyId(companyId);
  
  // Track changes
  const changes = new Map();
  const oldSettings = { ...settings.pfEsicSettings };
  
  // Update settings
  Object.keys(settingsData).forEach(key => {
    if (settings.pfEsicSettings[key] !== undefined) {
      if (settings.pfEsicSettings[key] !== settingsData[key]) {
        changes.set(`pfEsicSettings.${key}`, {
          old: settings.pfEsicSettings[key],
          new: settingsData[key]
        });
      }
      settings.pfEsicSettings[key] = settingsData[key];
    }
  });
  
  // Record change history
  if (changes.size > 0) {
    settings.recordChange(req.user.id, changes, reason || 'PF/ESIC settings updated');
  }
  
  await settings.save();
  
  res.status(200).json({
    status: 'success',
    message: 'PF/ESIC settings updated successfully',
    data: { settings: settings.pfEsicSettings }
  });
});

// @desc    Update salary component settings
// @route   PUT /api/settings/salary-components
// @access  Private/Admin
exports.updateSalaryComponentSettings = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  const { reason, ...settingsData } = req.body;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  const settings = await CompanySettings.getByCompanyId(companyId);
  
  // Track changes
  const changes = new Map();
  
  // Update settings
  Object.keys(settingsData).forEach(key => {
    if (settings.salaryComponentSettings[key] !== undefined) {
      if (settings.salaryComponentSettings[key] !== settingsData[key]) {
        changes.set(`salaryComponentSettings.${key}`, {
          old: settings.salaryComponentSettings[key],
          new: settingsData[key]
        });
      }
      settings.salaryComponentSettings[key] = settingsData[key];
    }
  });
  
  // Record change history
  if (changes.size > 0) {
    settings.recordChange(req.user.id, changes, reason || 'Salary component settings updated');
  }
  
  await settings.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Salary component settings updated successfully',
    data: { settings: settings.salaryComponentSettings }
  });
});

// @desc    Update tax settings
// @route   PUT /api/settings/tax
// @access  Private/Admin
exports.updateTaxSettings = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  const { reason, ...settingsData } = req.body;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  const settings = await CompanySettings.getByCompanyId(companyId);
  
  // Track changes
  const changes = new Map();
  
  // Update settings
  Object.keys(settingsData).forEach(key => {
    if (settings.taxSettings[key] !== undefined) {
      if (settings.taxSettings[key] !== settingsData[key]) {
        changes.set(`taxSettings.${key}`, {
          old: settings.taxSettings[key],
          new: settingsData[key]
        });
      }
      settings.taxSettings[key] = settingsData[key];
    }
  });
  
  // Record change history
  if (changes.size > 0) {
    settings.recordChange(req.user.id, changes, reason || 'Tax settings updated');
  }
  
  await settings.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Tax settings updated successfully',
    data: { settings: settings.taxSettings }
  });
});

// @desc    Update attendance settings
// @route   PUT /api/settings/attendance
// @access  Private/Admin
exports.updateAttendanceSettings = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  const { reason, ...settingsData } = req.body;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  const settings = await CompanySettings.getByCompanyId(companyId);
  
  // Track changes
  const changes = new Map();
  
  // Update settings
  Object.keys(settingsData).forEach(key => {
    if (settings.attendanceSettings[key] !== undefined) {
      if (settings.attendanceSettings[key] !== settingsData[key]) {
        changes.set(`attendanceSettings.${key}`, {
          old: settings.attendanceSettings[key],
          new: settingsData[key]
        });
      }
      settings.attendanceSettings[key] = settingsData[key];
    }
  });
  
  // Record change history
  if (changes.size > 0) {
    settings.recordChange(req.user.id, changes, reason || 'Attendance settings updated');
  }
  
  await settings.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Attendance settings updated successfully',
    data: { settings: settings.attendanceSettings }
  });
});

// @desc    Update leave settings
// @route   PUT /api/settings/leave
// @access  Private/Admin
exports.updateLeaveSettings = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  const { reason, ...settingsData } = req.body;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  const settings = await CompanySettings.getByCompanyId(companyId);
  
  // Track changes
  const changes = new Map();
  
  // Update settings
  Object.keys(settingsData).forEach(key => {
    if (settings.leaveSettings[key] !== undefined) {
      if (settings.leaveSettings[key] !== settingsData[key]) {
        changes.set(`leaveSettings.${key}`, {
          old: settings.leaveSettings[key],
          new: settingsData[key]
        });
      }
      settings.leaveSettings[key] = settingsData[key];
    }
  });
  
  // Record change history
  if (changes.size > 0) {
    settings.recordChange(req.user.id, changes, reason || 'Leave settings updated');
  }
  
  await settings.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Leave settings updated successfully',
    data: { settings: settings.leaveSettings }
  });
});

// @desc    Update payroll settings
// @route   PUT /api/settings/payroll
// @access  Private/Admin
exports.updatePayrollSettings = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  const { reason, ...settingsData } = req.body;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  const settings = await CompanySettings.getByCompanyId(companyId);
  
  // Track changes
  const changes = new Map();
  
  // Update settings
  Object.keys(settingsData).forEach(key => {
    if (settings.payrollSettings[key] !== undefined) {
      if (settings.payrollSettings[key] !== settingsData[key]) {
        changes.set(`payrollSettings.${key}`, {
          old: settings.payrollSettings[key],
          new: settingsData[key]
        });
      }
      settings.payrollSettings[key] = settingsData[key];
    }
  });
  
  // Record change history
  if (changes.size > 0) {
    settings.recordChange(req.user.id, changes, reason || 'Payroll settings updated');
  }
  
  await settings.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Payroll settings updated successfully',
    data: { settings: settings.payrollSettings }
  });
});

// @desc    Update bonus settings
// @route   PUT /api/settings/bonus
// @access  Private/Admin
exports.updateBonusSettings = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  const { reason, ...settingsData } = req.body;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  const settings = await CompanySettings.getByCompanyId(companyId);
  
  // Track changes
  const changes = new Map();
  
  // Update settings
  Object.keys(settingsData).forEach(key => {
    if (settings.bonusSettings[key] !== undefined) {
      if (settings.bonusSettings[key] !== settingsData[key]) {
        changes.set(`bonusSettings.${key}`, {
          old: settings.bonusSettings[key],
          new: settingsData[key]
        });
      }
      settings.bonusSettings[key] = settingsData[key];
    }
  });
  
  // Record change history
  if (changes.size > 0) {
    settings.recordChange(req.user.id, changes, reason || 'Bonus settings updated');
  }
  
  await settings.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Bonus settings updated successfully',
    data: { settings: settings.bonusSettings }
  });
});

// @desc    Update notification settings
// @route   PUT /api/settings/notifications
// @access  Private/Admin
exports.updateNotificationSettings = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  const { reason, ...settingsData } = req.body;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  const settings = await CompanySettings.getByCompanyId(companyId);
  
  // Track changes
  const changes = new Map();
  
  // Update settings
  Object.keys(settingsData).forEach(key => {
    if (settings.notificationSettings[key] !== undefined) {
      if (settings.notificationSettings[key] !== settingsData[key]) {
        changes.set(`notificationSettings.${key}`, {
          old: settings.notificationSettings[key],
          new: settingsData[key]
        });
      }
      settings.notificationSettings[key] = settingsData[key];
    }
  });
  
  // Record change history
  if (changes.size > 0) {
    settings.recordChange(req.user.id, changes, reason || 'Notification settings updated');
  }
  
  await settings.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Notification settings updated successfully',
    data: { settings: settings.notificationSettings }
  });
});

// @desc    Update compliance settings
// @route   PUT /api/settings/compliance
// @access  Private/Admin
exports.updateComplianceSettings = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  const { reason, ...settingsData } = req.body;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  const settings = await CompanySettings.getByCompanyId(companyId);
  
  // Track changes
  const changes = new Map();
  
  // Update settings
  Object.keys(settingsData).forEach(key => {
    if (settings.complianceSettings[key] !== undefined) {
      if (settings.complianceSettings[key] !== settingsData[key]) {
        changes.set(`complianceSettings.${key}`, {
          old: settings.complianceSettings[key],
          new: settingsData[key]
        });
      }
      settings.complianceSettings[key] = settingsData[key];
    }
  });
  
  // Record change history
  if (changes.size > 0) {
    settings.recordChange(req.user.id, changes, reason || 'Compliance settings updated');
  }
  
  await settings.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Compliance settings updated successfully',
    data: { settings: settings.complianceSettings }
  });
});

// @desc    Update all settings at once
// @route   PUT /api/settings
// @access  Private/Admin
exports.updateAllSettings = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  const { reason, ...settingsData } = req.body;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  const settings = await CompanySettings.getByCompanyId(companyId);
  
  // Track changes
  const changes = new Map();
  
  // Update all setting categories
  const categories = [
    'pfEsicSettings',
    'salaryComponentSettings',
    'taxSettings',
    'attendanceSettings',
    'leaveSettings',
    'payrollSettings',
    'bonusSettings',
    'notificationSettings',
    'complianceSettings'
  ];
  
  categories.forEach(category => {
    if (settingsData[category]) {
      Object.keys(settingsData[category]).forEach(key => {
        if (settings[category][key] !== undefined) {
          if (settings[category][key] !== settingsData[category][key]) {
            changes.set(`${category}.${key}`, {
              old: settings[category][key],
              new: settingsData[category][key]
            });
          }
          settings[category][key] = settingsData[category][key];
        }
      });
    }
  });
  
  // Record change history
  if (changes.size > 0) {
    settings.recordChange(req.user.id, changes, reason || 'Settings updated');
  }
  
  await settings.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Settings updated successfully',
    data: { settings }
  });
});

// @desc    Get change history
// @route   GET /api/settings/history
// @access  Private/Admin
exports.getChangeHistory = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  const { page = 1, limit = 20 } = req.query;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  const settings = await CompanySettings.findOne({ companyId })
    .populate('changeHistory.modifiedBy', 'name email')
    .populate('lastModifiedBy', 'name email');
  
  if (!settings) {
    return res.status(404).json({
      status: 'error',
      message: 'Settings not found'
    });
  }
  
  // Paginate change history
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const history = settings.changeHistory
    .sort((a, b) => b.modifiedAt - a.modifiedAt)
    .slice(skip, skip + parseInt(limit));
  
  res.status(200).json({
    status: 'success',
    results: history.length,
    data: {
      history,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: settings.changeHistory.length,
        pages: Math.ceil(settings.changeHistory.length / parseInt(limit))
      }
    }
  });
});

// @desc    Reset settings to default
// @route   POST /api/settings/reset
// @access  Private/Admin
exports.resetToDefault = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  const { reason } = req.body;
  
  if (!companyId) {
    return res.status(400).json({
      status: 'error',
      message: 'Company ID not found in user profile'
    });
  }
  
  // Delete existing settings
  await CompanySettings.findOneAndDelete({ companyId });
  
  // Create new default settings
  const settings = await CompanySettings.create({ companyId });
  
  // Record this action
  settings.recordChange(req.user.id, new Map([['action', { old: 'custom', new: 'default' }]]), reason || 'Reset to default settings');
  await settings.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Settings reset to default successfully',
    data: { settings }
  });
});
