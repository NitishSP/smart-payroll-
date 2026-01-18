const mongoose = require('mongoose');

const companySettingsSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    unique: true
  },
  
  // PF/ESIC Configuration
  pfEsicSettings: {
    pfEmployeeRate: {
      type: Number,
      default: 0.12,
      min: 0,
      max: 1,
      required: true
    },
    pfEmployerRate: {
      type: Number,
      default: 0.12,
      min: 0,
      max: 1,
      required: true
    },
    pfWageCeiling: {
      type: Number,
      default: 15000,
      min: 0,
      required: true
    },
    esicEmployeeRate: {
      type: Number,
      default: 0.0075,
      min: 0,
      max: 1,
      required: true
    },
    esicEmployerRate: {
      type: Number,
      default: 0.0325,
      min: 0,
      max: 1,
      required: true
    },
    esicWageCeiling: {
      type: Number,
      default: 21000,
      min: 0,
      required: true
    },
    pfApplicableFromDay1: {
      type: Boolean,
      default: false
    },
    esicApplicableFromDay1: {
      type: Boolean,
      default: false
    }
  },
  
  // Salary Components Configuration
  salaryComponentSettings: {
    hraPercentage: {
      type: Number,
      default: 40,
      min: 0,
      max: 100,
      required: true
    },
    conveyanceAllowance: {
      type: Number,
      default: 1600,
      min: 0,
      required: true
    },
    medicalAllowancePercentage: {
      type: Number,
      default: 5,
      min: 0,
      max: 100,
      required: true
    },
    specialAllowancePercentage: {
      type: Number,
      default: 10,
      min: 0,
      max: 100,
      required: true
    },
    gratuityPercentage: {
      type: Number,
      default: 4.81,
      min: 0,
      max: 100,
      required: true
    }
  },
  
  // Tax Configuration
  taxSettings: {
    professionalTaxAmount: {
      type: Number,
      default: 200,
      min: 0,
      required: true
    },
    professionalTaxApplicable: {
      type: Boolean,
      default: true
    },
    tdsApplicable: {
      type: Boolean,
      default: false
    },
    tdsThreshold: {
      type: Number,
      default: 250000,
      min: 0
    }
  },
  
  // Attendance & Leave Configuration
  attendanceSettings: {
    lateMarkThresholdMinutes: {
      type: Number,
      default: 15,
      min: 0,
      max: 60,
      required: true
    },
    lateMarkPenaltyAmount: {
      type: Number,
      default: 100,
      min: 0,
      required: true
    },
    halfDayThresholdHours: {
      type: Number,
      default: 4,
      min: 0,
      max: 12,
      required: true
    },
    fullDayMinimumHours: {
      type: Number,
      default: 8,
      min: 0,
      max: 24,
      required: true
    },
    overtimeEnabled: {
      type: Boolean,
      default: true
    },
    overtimeRateMultiplier: {
      type: Number,
      default: 1.5,
      min: 1,
      max: 3,
      required: true
    },
    geofenceEnabled: {
      type: Boolean,
      default: false
    },
    geofenceRadiusMeters: {
      type: Number,
      default: 200,
      min: 0,
      max: 5000
    }
  },
  
  // Leave Configuration
  leaveSettings: {
    casualLeavePerYear: {
      type: Number,
      default: 12,
      min: 0,
      max: 365,
      required: true
    },
    sickLeavePerYear: {
      type: Number,
      default: 12,
      min: 0,
      max: 365,
      required: true
    },
    earnedLeavePerYear: {
      type: Number,
      default: 15,
      min: 0,
      max: 365,
      required: true
    },
    maternityLeaveDays: {
      type: Number,
      default: 180,
      min: 0,
      max: 365
    },
    paternityLeaveDays: {
      type: Number,
      default: 7,
      min: 0,
      max: 365
    },
    carryForwardEnabled: {
      type: Boolean,
      default: true
    },
    maxCarryForwardDays: {
      type: Number,
      default: 30,
      min: 0,
      max: 365
    },
    encashmentEnabled: {
      type: Boolean,
      default: true
    },
    maxEncashmentDays: {
      type: Number,
      default: 15,
      min: 0,
      max: 365
    }
  },
  
  // Payroll Processing Configuration
  payrollSettings: {
    payrollCycleDay: {
      type: Number,
      default: 1,
      min: 1,
      max: 31,
      required: true
    },
    payrollProcessingDay: {
      type: Number,
      default: 1,
      min: 1,
      max: 31,
      required: true
    },
    salaryPaymentMode: {
      type: String,
      enum: ['bank_transfer', 'cash', 'cheque', 'mixed'],
      default: 'bank_transfer'
    },
    autoGeneratePayslips: {
      type: Boolean,
      default: true
    },
    autoSendPayslipEmails: {
      type: Boolean,
      default: false
    },
    includeEmployerContributionsInCTC: {
      type: Boolean,
      default: true
    }
  },
  
  // Bonus & Incentive Configuration
  bonusSettings: {
    annualBonusEnabled: {
      type: Boolean,
      default: false
    },
    annualBonusPercentage: {
      type: Number,
      default: 8.33,
      min: 0,
      max: 100
    },
    performanceBonusEnabled: {
      type: Boolean,
      default: false
    },
    festivalBonusEnabled: {
      type: Boolean,
      default: false
    }
  },
  
  // Notification Settings
  notificationSettings: {
    emailNotificationsEnabled: {
      type: Boolean,
      default: true
    },
    smsNotificationsEnabled: {
      type: Boolean,
      default: false
    },
    whatsappNotificationsEnabled: {
      type: Boolean,
      default: false
    },
    notifyOnLeaveApplication: {
      type: Boolean,
      default: true
    },
    notifyOnPayrollGeneration: {
      type: Boolean,
      default: true
    },
    notifyOnAttendanceRegularization: {
      type: Boolean,
      default: true
    }
  },
  
  // Compliance Settings
  complianceSettings: {
    labourWelfareFundApplicable: {
      type: Boolean,
      default: false
    },
    labourWelfareFundAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    minimumWages: {
      type: Number,
      default: 15000,
      min: 0,
      required: true
    },
    providentFundCode: {
      type: String,
      trim: true
    },
    esicCode: {
      type: String,
      trim: true
    },
    panNumber: {
      type: String,
      trim: true
    },
    tanNumber: {
      type: String,
      trim: true
    }
  },
  
  // Custom Settings (for future extensibility)
  customSettings: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: new Map()
  },
  
  // Audit Trail
  isActive: {
    type: Boolean,
    default: true
  },
  
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  changeHistory: [{
    modifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    modifiedAt: {
      type: Date,
      default: Date.now
    },
    changes: {
      type: mongoose.Schema.Types.Mixed
    },
    reason: String
  }],
  
  effectiveFrom: {
    type: Date,
    default: Date.now
  },
  
  remarks: String
  
}, {
  timestamps: true
});

// Index for quick lookup
companySettingsSchema.index({ companyId: 1 });

// Method to track changes
companySettingsSchema.methods.recordChange = function(userId, changes, reason) {
  // Convert Map to plain object if needed
  const changesObj = changes instanceof Map ? Object.fromEntries(changes) : changes;
  
  this.changeHistory.push({
    modifiedBy: userId,
    modifiedAt: new Date(),
    changes: changesObj,
    reason: reason
  });
  this.lastModifiedBy = userId;
};

// Method to get all settings as flat object
companySettingsSchema.methods.getAllSettings = function() {
  return {
    pfEsic: this.pfEsicSettings,
    salaryComponents: this.salaryComponentSettings,
    tax: this.taxSettings,
    attendance: this.attendanceSettings,
    leave: this.leaveSettings,
    payroll: this.payrollSettings,
    bonus: this.bonusSettings,
    notifications: this.notificationSettings,
    compliance: this.complianceSettings,
    custom: this.customSettings
  };
};

// Static method to get settings by company ID
companySettingsSchema.statics.getByCompanyId = async function(companyId) {
  let settings = await this.findOne({ companyId, isActive: true });
  
  // If no settings exist, create default settings
  if (!settings) {
    settings = await this.create({ companyId });
  }
  
  return settings;
};

// Validation: Ensure rates are valid percentages
companySettingsSchema.pre('save', function(next) {
  // Validate PF rates
  if (this.pfEsicSettings.pfEmployeeRate < 0 || this.pfEsicSettings.pfEmployeeRate > 1) {
    return next(new Error('PF Employee Rate must be between 0 and 1'));
  }
  
  // Validate ESIC rates
  if (this.pfEsicSettings.esicEmployeeRate < 0 || this.pfEsicSettings.esicEmployeeRate > 1) {
    return next(new Error('ESIC Employee Rate must be between 0 and 1'));
  }
  
  // Validate HRA percentage
  if (this.salaryComponentSettings.hraPercentage < 0 || this.salaryComponentSettings.hraPercentage > 100) {
    return next(new Error('HRA Percentage must be between 0 and 100'));
  }
  
  next();
});

module.exports = mongoose.model('CompanySettings', companySettingsSchema);
