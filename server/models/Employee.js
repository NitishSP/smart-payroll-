const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  employeeCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Personal Information
  personalInfo: {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true
    },
    middleName: String,
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true
    },
    dateOfBirth: {
      type: Date,
      required: true
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      required: true
    },
    maritalStatus: {
      type: String,
      enum: ['single', 'married', 'divorced', 'widowed']
    },
    bloodGroup: String,
    fatherName: String,
    motherName: String,
    spouseName: String,
    nationality: { type: String, default: 'Indian' }
  },
  
  // Contact Information
  contactInfo: {
    personalEmail: {
      type: String,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      required: true
    },
    alternatePhone: String,
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String
    }
  },
  
  // Address
  address: {
    current: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: { type: String, default: 'India' }
    },
    permanent: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: { type: String, default: 'India' }
    },
    sameAsCurrent: { type: Boolean, default: false }
  },
  
  // Employment Details
  employmentDetails: {
    designation: {
      type: String,
      required: true
    },
    department: {
      type: String,
      required: true
    },
    joiningDate: {
      type: Date,
      required: true
    },
    confirmationDate: Date,
    employmentType: {
      type: String,
      enum: ['permanent', 'contract', 'temporary', 'intern'],
      default: 'permanent'
    },
    workLocation: String,
    reportingManager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee'
    },
    probationPeriod: { type: Number, default: 6 }, // in months
    noticePeriod: { type: Number, default: 30 } // in days
  },
  
  // Salary Details
  salaryDetails: {
    basic: {
      type: Number,
      required: true
    },
    hra: Number,
    conveyance: Number,
    medicalAllowance: Number,
    specialAllowance: Number,
    otherAllowances: [{
      name: String,
      amount: Number
    }],
    grossSalary: Number,
    ctc: Number,
    paymentMode: {
      type: String,
      enum: ['bank_transfer', 'cash', 'cheque'],
      default: 'bank_transfer'
    },
    effectiveFrom: Date
  },
  
  // Bank Details
  bankDetails: {
    accountHolderName: String,
    bankName: String,
    accountNumber: String,
    ifscCode: String,
    branch: String,
    accountType: {
      type: String,
      enum: ['savings', 'current']
    }
  },
  
  // PF Details
  pfDetails: {
    uanNumber: {
      type: String,
      sparse: true,
      unique: true
    },
    pfNumber: String,
    pfApplicable: {
      type: Boolean,
      default: true
    },
    pfJoiningDate: Date,
    previousPfNumber: String,
    pfNominee: {
      name: String,
      relationship: String,
      dateOfBirth: Date,
      share: Number
    }
  },
  
  // ESIC Details
  esicDetails: {
    esicNumber: {
      type: String,
      sparse: true
    },
    esicApplicable: {
      type: Boolean,
      default: false
    },
    esicJoiningDate: Date,
    dispensary: String
  },
  
  // Tax Details
  taxDetails: {
    panNumber: {
      type: String,
      uppercase: true,
      sparse: true
    },
    aadharNumber: String,
    taxRegime: {
      type: String,
      enum: ['old', 'new'],
      default: 'new'
    }
  },
  
  // Leave Balance
  leaveBalance: {
    casual: { type: Number, default: 12 },
    sick: { type: Number, default: 12 },
    earned: { type: Number, default: 15 },
    unpaid: { type: Number, default: 0 },
    maternity: { type: Number, default: 0 },
    paternity: { type: Number, default: 0 }
  },
  
  // Documents
  documents: [{
    type: {
      type: String,
      enum: ['resume', 'aadhar', 'pan', 'passport', 'degree', 'experience_letter', 'other']
    },
    fileName: String,
    filePath: String,
    uploadDate: { type: Date, default: Date.now }
  }],
  
  // Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'resigned', 'terminated', 'on_leave'],
    default: 'active'
  },
  
  exitDetails: {
    lastWorkingDate: Date,
    resignationDate: Date,
    reason: String,
    exitInterviewDone: Boolean,
    fullAndFinalSettlement: Boolean
  },
  
  profilePicture: String,
  
  // Biometric/Attendance
  biometricId: String,
  rfidCard: String
  
}, {
  timestamps: true
});

// Virtual for full name
employeeSchema.virtual('fullName').get(function() {
  return `${this.personalInfo.firstName} ${this.personalInfo.middleName || ''} ${this.personalInfo.lastName}`.trim();
});

// Virtual for age
employeeSchema.virtual('age').get(function() {
  if (!this.personalInfo.dateOfBirth) return null;
  const today = new Date();
  const birthDate = new Date(this.personalInfo.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
});

// Ensure virtuals are included in JSON
employeeSchema.set('toJSON', { virtuals: true });
employeeSchema.set('toObject', { virtuals: true });

// Calculate gross salary before saving
employeeSchema.pre('save', function(next) {
  if (this.salaryDetails.basic) {
    const { basic, hra, conveyance, medicalAllowance, specialAllowance, otherAllowances } = this.salaryDetails;
    
    let totalOtherAllowances = 0;
    if (otherAllowances && otherAllowances.length > 0) {
      totalOtherAllowances = otherAllowances.reduce((sum, allowance) => sum + (allowance.amount || 0), 0);
    }
    
    this.salaryDetails.grossSalary = 
      (basic || 0) + 
      (hra || 0) + 
      (conveyance || 0) + 
      (medicalAllowance || 0) + 
      (specialAllowance || 0) + 
      totalOtherAllowances;
  }
  next();
});

module.exports = mongoose.model('Employee', employeeSchema);
