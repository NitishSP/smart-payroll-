const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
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
  date: {
    type: Date,
    required: true
  },
  
  // Clock In/Out
  clockIn: {
    time: Date,
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        index: '2dsphere'
      }
    },
    address: String,
    ipAddress: String,
    device: String
  },
  
  clockOut: {
    time: Date,
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        index: '2dsphere'
      }
    },
    address: String,
    ipAddress: String,
    device: String
  },
  
  // Status
  status: {
    type: String,
    enum: ['present', 'absent', 'half_day', 'leave', 'holiday', 'week_off'],
    default: 'absent'
  },
  
  // Working Hours
  workingHours: {
    type: Number,
    default: 0
  },
  
  // Overtime
  overtimeHours: {
    type: Number,
    default: 0
  },
  
  // Late/Early Departure
  isLate: {
    type: Boolean,
    default: false
  },
  lateByMinutes: {
    type: Number,
    default: 0
  },
  earlyDepartureMinutes: {
    type: Number,
    default: 0
  },
  
  // Breaks
  breaks: [{
    breakStart: Date,
    breakEnd: Date,
    duration: Number, // in minutes
    type: {
      type: String,
      enum: ['lunch', 'tea', 'other'],
      default: 'other'
    }
  }],
  
  totalBreakTime: {
    type: Number,
    default: 0
  },
  
  // Leave Reference
  leaveId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Leave'
  },
  
  // Manual Attendance
  isManual: {
    type: Boolean,
    default: false
  },
  manualEntryBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  manualEntryReason: String,
  
  // Biometric
  biometricVerified: {
    type: Boolean,
    default: false
  },
  biometricData: String,
  
  // Geofencing
  isWithinGeofence: {
    type: Boolean,
    default: false
  },
  
  // Remarks
  remarks: String,
  
  // Approval (for manual entries)
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvalDate: Date
  
}, {
  timestamps: true
});

// Compound index for employee and date (prevents duplicate attendance)
attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

// Calculate working hours before save
attendanceSchema.pre('save', function(next) {
  if (this.clockIn && this.clockIn.time && this.clockOut && this.clockOut.time) {
    const clockInTime = new Date(this.clockIn.time);
    const clockOutTime = new Date(this.clockOut.time);
    
    const totalMinutes = (clockOutTime - clockInTime) / (1000 * 60);
    const workingMinutes = totalMinutes - (this.totalBreakTime || 0);
    
    this.workingHours = parseFloat((workingMinutes / 60).toFixed(2));
    
    // Calculate overtime (if working hours > 8)
    if (this.workingHours > 8) {
      this.overtimeHours = parseFloat((this.workingHours - 8).toFixed(2));
    }
  }
  next();
});

module.exports = mongoose.model('Attendance', attendanceSchema);
