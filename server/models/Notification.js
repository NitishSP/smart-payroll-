const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company'
  },
  
  // Recipient
  recipientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  recipientType: {
    type: String,
    enum: ['user', 'employee', 'admin', 'all'],
    default: 'user'
  },
  
  // Notification Details
  type: {
    type: String,
    enum: ['payroll', 'leave', 'attendance', 'pf_esic', 'ticket', 'alert', 'reminder'],
    required: true
  },
  
  title: {
    type: String,
    required: true
  },
  
  message: {
    type: String,
    required: true
  },
  
  // Priority
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  
  // Channels
  channels: {
    inApp: {
      type: Boolean,
      default: true
    },
    email: {
      type: Boolean,
      default: false
    },
    sms: {
      type: Boolean,
      default: false
    },
    whatsapp: {
      type: Boolean,
      default: false
    }
  },
  
  // Status
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed'],
    default: 'pending'
  },
  
  // Delivery Status
  deliveryStatus: {
    email: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      error: String
    },
    sms: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      error: String,
      messageId: String
    },
    whatsapp: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      error: String,
      messageId: String
    }
  },
  
  // Read Status
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: Date,
  
  // Action Link
  actionLink: String,
  actionText: String,
  
  // Related Entity
  relatedEntity: {
    entityType: {
      type: String,
      enum: ['payroll', 'leave', 'attendance', 'ticket', 'pf_esic', 'employee']
    },
    entityId: mongoose.Schema.Types.ObjectId
  },
  
  // Metadata
  metadata: mongoose.Schema.Types.Mixed,
  
  // Expiry
  expiresAt: Date,
  
  // Scheduled
  scheduledFor: Date,
  
  // Sent By
  sentBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
  
}, {
  timestamps: true
});

// Index for faster queries
notificationSchema.index({ recipientId: 1, createdAt: -1 });
notificationSchema.index({ companyId: 1, type: 1 });
notificationSchema.index({ status: 1, scheduledFor: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
