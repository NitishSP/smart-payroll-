const mongoose = require('mongoose');

const pfEsicRecordSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  
  // Period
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
  
  // Type
  type: {
    type: String,
    enum: ['PF', 'ESIC', 'BOTH'],
    required: true
  },
  
  // Employee Records
  employeeRecords: [{
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee'
    },
    employeeCode: String,
    employeeName: String,
    uanNumber: String,
    pfNumber: String,
    esicNumber: String,
    
    // PF Details
    pfWages: Number,
    pfEmployeeContribution: Number,
    pfEmployerContribution: Number,
    pfTotal: Number,
    
    // ESIC Details
    esicWages: Number,
    esicEmployeeContribution: Number,
    esicEmployerContribution: Number,
    esicTotal: Number,
    
    // Days
    workingDays: Number,
    
    // Status
    pfApplicable: Boolean,
    esicApplicable: Boolean,
    
    // Validation
    uanValidated: {
      type: Boolean,
      default: false
    },
    validationDate: Date,
    validationErrors: [String]
  }],
  
  // Summary
  summary: {
    totalEmployees: { type: Number, default: 0 },
    
    // PF Summary
    pfEmployees: { type: Number, default: 0 },
    totalPfWages: { type: Number, default: 0 },
    totalPfEmployeeContribution: { type: Number, default: 0 },
    totalPfEmployerContribution: { type: Number, default: 0 },
    totalPfAmount: { type: Number, default: 0 },
    
    // ESIC Summary
    esicEmployees: { type: Number, default: 0 },
    totalEsicWages: { type: Number, default: 0 },
    totalEsicEmployeeContribution: { type: Number, default: 0 },
    totalEsicEmployerContribution: { type: Number, default: 0 },
    totalEsicAmount: { type: Number, default: 0 }
  },
  
  // ECR File Generation
  ecrGenerated: {
    type: Boolean,
    default: false
  },
  ecrFilePath: String,
  ecrGeneratedDate: Date,
  ecrGeneratedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Challan Details
  challan: {
    challanNumber: String,
    challanDate: Date,
    paymentDate: Date,
    paymentMode: String,
    bankName: String,
    transactionId: String,
    amountPaid: Number,
    receiptPath: String
  },
  
  // Upload Status
  uploadStatus: {
    type: String,
    enum: ['pending', 'uploaded', 'verified', 'rejected'],
    default: 'pending'
  },
  uploadDate: Date,
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Due Date & Reminders
  dueDate: Date,
  remindersSent: [{
    sentDate: Date,
    recipientEmail: String,
    status: String
  }],
  
  // Status
  status: {
    type: String,
    enum: ['draft', 'generated', 'paid', 'filed'],
    default: 'draft'
  },
  
  // Remarks
  remarks: String,
  
  // Notifications
  notificationSent: {
    type: Boolean,
    default: false
  },
  notificationSentDate: Date
  
}, {
  timestamps: true
});

// Compound index
pfEsicRecordSchema.index({ companyId: 1, month: 1, year: 1, type: 1 });

// Calculate summary before save
pfEsicRecordSchema.pre('save', function(next) {
  if (this.employeeRecords && this.employeeRecords.length > 0) {
    let pfEmployees = 0;
    let totalPfWages = 0;
    let totalPfEmployeeContribution = 0;
    let totalPfEmployerContribution = 0;
    
    let esicEmployees = 0;
    let totalEsicWages = 0;
    let totalEsicEmployeeContribution = 0;
    let totalEsicEmployerContribution = 0;
    
    this.employeeRecords.forEach(record => {
      if (record.pfApplicable) {
        pfEmployees++;
        totalPfWages += record.pfWages || 0;
        totalPfEmployeeContribution += record.pfEmployeeContribution || 0;
        totalPfEmployerContribution += record.pfEmployerContribution || 0;
      }
      
      if (record.esicApplicable) {
        esicEmployees++;
        totalEsicWages += record.esicWages || 0;
        totalEsicEmployeeContribution += record.esicEmployeeContribution || 0;
        totalEsicEmployerContribution += record.esicEmployerContribution || 0;
      }
    });
    
    this.summary = {
      totalEmployees: this.employeeRecords.length,
      pfEmployees,
      totalPfWages: parseFloat(totalPfWages.toFixed(2)),
      totalPfEmployeeContribution: parseFloat(totalPfEmployeeContribution.toFixed(2)),
      totalPfEmployerContribution: parseFloat(totalPfEmployerContribution.toFixed(2)),
      totalPfAmount: parseFloat((totalPfEmployeeContribution + totalPfEmployerContribution).toFixed(2)),
      esicEmployees,
      totalEsicWages: parseFloat(totalEsicWages.toFixed(2)),
      totalEsicEmployeeContribution: parseFloat(totalEsicEmployeeContribution.toFixed(2)),
      totalEsicEmployerContribution: parseFloat(totalEsicEmployerContribution.toFixed(2)),
      totalEsicAmount: parseFloat((totalEsicEmployeeContribution + totalEsicEmployerContribution).toFixed(2))
    };
  }
  
  next();
});

module.exports = mongoose.model('PfEsicRecord', pfEsicRecordSchema);
