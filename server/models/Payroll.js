const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  
  // Pay Period
  month: {
    type: Number,
    required: true,
    min: 1,
    max: 12
  },
  year: {
    type: Number,
    required: true
  },
  payPeriod: {
    startDate: Date,
    endDate: Date
  },
  
  // Attendance Summary
  attendanceSummary: {
    totalDays: { type: Number, default: 0 },
    presentDays: { type: Number, default: 0 },
    absentDays: { type: Number, default: 0 },
    paidLeaveDays: { type: Number, default: 0 },
    unpaidLeaveDays: { type: Number, default: 0 },
    weekOffDays: { type: Number, default: 0 },
    holidays: { type: Number, default: 0 },
    halfDays: { type: Number, default: 0 },
    lateMarks: { type: Number, default: 0 },
    overtimeHours: { type: Number, default: 0 }
  },
  
  // Salary Components - Earnings
  earnings: {
    basic: { type: Number, default: 0 },
    hra: { type: Number, default: 0 },
    conveyance: { type: Number, default: 0 },
    medicalAllowance: { type: Number, default: 0 },
    specialAllowance: { type: Number, default: 0 },
    otherAllowances: [{
      name: String,
      amount: Number
    }],
    overtimePay: { type: Number, default: 0 },
    bonus: { type: Number, default: 0 },
    incentive: { type: Number, default: 0 },
    arrears: { type: Number, default: 0 }
  },
  
  // Salary Components - Deductions
  deductions: {
    pfEmployee: { type: Number, default: 0 },
    esicEmployee: { type: Number, default: 0 },
    professionalTax: { type: Number, default: 0 },
    tds: { type: Number, default: 0 },
    loanRepayment: { type: Number, default: 0 },
    advanceDeduction: { type: Number, default: 0 },
    lateDeduction: { type: Number, default: 0 },
    absentDeduction: { type: Number, default: 0 },
    otherDeductions: [{
      name: String,
      amount: Number
    }]
  },
  
  // Employer Contributions
  employerContributions: {
    pfEmployer: { type: Number, default: 0 },
    esicEmployer: { type: Number, default: 0 },
    gratuity: { type: Number, default: 0 }
  },
  
  // Calculated Amounts
  grossEarnings: { type: Number, default: 0 },
  totalDeductions: { type: Number, default: 0 },
  netPay: { type: Number, default: 0 },
  
  // CTC for the month
  ctc: { type: Number, default: 0 },
  
  // Payment Details
  paymentDetails: {
    paymentDate: Date,
    paymentMode: {
      type: String,
      enum: ['bank_transfer', 'cash', 'cheque']
    },
    bankName: String,
    accountNumber: String,
    transactionId: String,
    chequeNumber: String
  },
  
  // Status
  status: {
    type: String,
    enum: ['draft', 'pending', 'approved', 'processed', 'paid'],
    default: 'draft'
  },
  
  // Approval Workflow
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  processedDate: Date,
  
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvalDate: Date,
  
  paidBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  paidDate: Date,
  
  // Payslip
  payslipGenerated: {
    type: Boolean,
    default: false
  },
  payslipPath: String,
  payslipGeneratedDate: Date,
  
  // Email Status
  emailSent: {
    type: Boolean,
    default: false
  },
  emailSentDate: Date,
  
  // Remarks
  remarks: String,
  
  // Revision
  isRevised: {
    type: Boolean,
    default: false
  },
  revisedFrom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payroll'
  },
  revisionReason: String
  
}, {
  timestamps: true
});

// Compound index for employee, month, and year
payrollSchema.index({ employeeId: 1, month: 1, year: 1 });

// Calculate totals before save
payrollSchema.pre('save', function(next) {
  // Calculate gross earnings
  let grossEarnings = 0;
  grossEarnings += this.earnings.basic || 0;
  grossEarnings += this.earnings.hra || 0;
  grossEarnings += this.earnings.conveyance || 0;
  grossEarnings += this.earnings.medicalAllowance || 0;
  grossEarnings += this.earnings.specialAllowance || 0;
  grossEarnings += this.earnings.overtimePay || 0;
  grossEarnings += this.earnings.bonus || 0;
  grossEarnings += this.earnings.incentive || 0;
  grossEarnings += this.earnings.arrears || 0;
  
  if (this.earnings.otherAllowances && this.earnings.otherAllowances.length > 0) {
    grossEarnings += this.earnings.otherAllowances.reduce((sum, item) => sum + (item.amount || 0), 0);
  }
  
  this.grossEarnings = parseFloat(grossEarnings.toFixed(2));
  
  // Calculate total deductions
  let totalDeductions = 0;
  totalDeductions += this.deductions.pfEmployee || 0;
  totalDeductions += this.deductions.esicEmployee || 0;
  totalDeductions += this.deductions.professionalTax || 0;
  totalDeductions += this.deductions.tds || 0;
  totalDeductions += this.deductions.loanRepayment || 0;
  totalDeductions += this.deductions.advanceDeduction || 0;
  totalDeductions += this.deductions.lateDeduction || 0;
  totalDeductions += this.deductions.absentDeduction || 0;
  
  if (this.deductions.otherDeductions && this.deductions.otherDeductions.length > 0) {
    totalDeductions += this.deductions.otherDeductions.reduce((sum, item) => sum + (item.amount || 0), 0);
  }
  
  this.totalDeductions = parseFloat(totalDeductions.toFixed(2));
  
  // Calculate net pay
  this.netPay = parseFloat((this.grossEarnings - this.totalDeductions).toFixed(2));
  
  // Calculate CTC (including employer contributions)
  const employerPF = this.employerContributions.pfEmployer || 0;
  const employerESIC = this.employerContributions.esicEmployer || 0;
  const gratuity = this.employerContributions.gratuity || 0;
  
  this.ctc = parseFloat((this.grossEarnings + employerPF + employerESIC + gratuity).toFixed(2));
  
  next();
});

module.exports = mongoose.model('Payroll', payrollSchema);
