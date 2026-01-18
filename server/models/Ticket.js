const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  ticketNumber: {
    type: String,
    required: true,
    unique: true
  },
  
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  
  // Raised By
  raisedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  
  // Ticket Details
  subject: {
    type: String,
    required: true,
    trim: true
  },
  
  category: {
    type: String,
    enum: ['salary', 'pf', 'esic', 'tax', 'leave', 'attendance', 'other'],
    required: true
  },
  
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  
  description: {
    type: String,
    required: true
  },
  
  // Attachments
  attachments: [{
    fileName: String,
    filePath: String,
    fileSize: Number,
    mimeType: String,
    uploadDate: { type: Date, default: Date.now },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  
  // Assignment
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedDate: Date,
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Status
  status: {
    type: String,
    enum: ['open', 'in_progress', 'resolved', 'closed'],
    default: 'open'
  },
  
  // Resolution
  resolution: String,
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolvedDate: Date,
  
  closedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  closedDate: Date,
  
  // Thread/Conversations
  conversations: [{
    message: {
      type: String,
      required: true
    },
    sentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    sentAt: {
      type: Date,
      default: Date.now
    },
    attachments: [{
      fileName: String,
      filePath: String
    }],
    isInternal: {
      type: Boolean,
      default: false
    }
  }],
  
  // Tags
  tags: [String],
  
  // Rating (after resolution)
  rating: {
    score: {
      type: Number,
      min: 1,
      max: 5
    },
    feedback: String,
    ratedAt: Date
  },
  
  // SLA
  sla: {
    responseTime: Number, // in hours
    resolutionTime: Number, // in hours
    breached: {
      type: Boolean,
      default: false
    }
  },
  
  // Notifications
  notificationsSent: [{
    type: {
      type: String,
      enum: ['email', 'sms', 'in_app']
    },
    recipient: String,
    sentAt: Date,
    status: String
  }]
  
}, {
  timestamps: true
});

// Generate ticket number before save
ticketSchema.pre('save', async function(next) {
  if (!this.ticketNumber) {
    const count = await mongoose.model('Ticket').countDocuments();
    this.ticketNumber = `TKT${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Ticket', ticketSchema);
