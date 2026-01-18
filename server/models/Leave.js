const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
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
  
  leaveType: {
    type: String,
    enum: ['casual', 'sick', 'earned', 'unpaid', 'maternity', 'paternity'],
    required: true
  },
  
  startDate: {
    type: Date,
    required: true
  },
  
  endDate: {
    type: Date,
    required: true
  },
  
  numberOfDays: {
    type: Number,
    required: true
  },
  
  isHalfDay: {
    type: Boolean,
    default: false
  },
  
  halfDaySession: {
    type: String,
    enum: ['first_half', 'second_half']
  },
  
  reason: {
    type: String,
    required: true
  },
  
  // Supporting Documents
  documents: [{
    fileName: String,
    filePath: String,
    uploadDate: { type: Date, default: Date.now }
  }],
  
  // Approval Flow
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled'],
    default: 'pending'
  },
  
  appliedDate: {
    type: Date,
    default: Date.now
  },
  
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  reviewedDate: Date,
  
  rejectionReason: String,
  
  // Manager/HR Comments
  comments: [{
    commentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    comment: String,
    commentDate: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Cancellation
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancellationDate: Date,
  cancellationReason: String,
  
  // Contact during leave
  contactDuringLeave: {
    phone: String,
    address: String
  }
  
}, {
  timestamps: true
});

// Calculate number of days before save
leaveSchema.pre('save', function(next) {
  if (this.startDate && this.endDate) {
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    const timeDiff = Math.abs(end - start);
    let days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) + 1;
    
    // Adjust for half day
    if (this.isHalfDay && days === 1) {
      days = 0.5;
    }
    
    this.numberOfDays = days;
  }
  next();
});

module.exports = mongoose.model('Leave', leaveSchema);
