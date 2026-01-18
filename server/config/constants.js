module.exports = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI,
  
  // JWT
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_REFRESH_EXPIRE: process.env.JWT_REFRESH_EXPIRE || '30d',
  
  // Email
  EMAIL_CONFIG: {
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  },
  EMAIL_FROM: process.env.EMAIL_FROM,
  
  // Twilio
  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN,
  TWILIO_PHONE_NUMBER: process.env.TWILIO_PHONE_NUMBER,
  TWILIO_WHATSAPP_NUMBER: process.env.TWILIO_WHATSAPP_NUMBER,
  
  // File Upload
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE) || 5242880, // 5MB
  UPLOAD_PATH: process.env.UPLOAD_PATH || './uploads',
  
  // PF/ESIC Rates
  PF_EMPLOYEE_RATE: parseFloat(process.env.PF_EMPLOYEE_RATE) || 0.12,
  PF_EMPLOYER_RATE: parseFloat(process.env.PF_EMPLOYER_RATE) || 0.12,
  ESIC_EMPLOYEE_RATE: parseFloat(process.env.ESIC_EMPLOYEE_RATE) || 0.0075,
  ESIC_EMPLOYER_RATE: parseFloat(process.env.ESIC_EMPLOYER_RATE) || 0.0325,
  ESIC_WAGE_CEILING: parseInt(process.env.ESIC_WAGE_CEILING) || 21000,
  
  // Tax
  PROFESSIONAL_TAX_LIMIT: parseInt(process.env.PROFESSIONAL_TAX_LIMIT) || 200,
  
  // Geofencing
  GEOFENCE_RADIUS: parseInt(process.env.GEOFENCE_RADIUS) || 200, // meters
  
  // Attendance
  LATE_MARK_THRESHOLD: parseInt(process.env.LATE_MARK_THRESHOLD) || 15, // minutes
  
  // User Roles
  ROLES: {
    ADMIN: 'admin',
    EMPLOYEE: 'employee',
    ACCOUNTANT: 'accountant'
  },
  
  // Leave Types
  LEAVE_TYPES: {
    CASUAL: 'casual',
    SICK: 'sick',
    EARNED: 'earned',
    UNPAID: 'unpaid',
    MATERNITY: 'maternity',
    PATERNITY: 'paternity'
  },
  
  // Leave Status
  LEAVE_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    CANCELLED: 'cancelled'
  },
  
  // Attendance Status
  ATTENDANCE_STATUS: {
    PRESENT: 'present',
    ABSENT: 'absent',
    HALF_DAY: 'half_day',
    LEAVE: 'leave',
    HOLIDAY: 'holiday',
    WEEK_OFF: 'week_off'
  },
  
  // Ticket Status
  TICKET_STATUS: {
    OPEN: 'open',
    IN_PROGRESS: 'in_progress',
    RESOLVED: 'resolved',
    CLOSED: 'closed'
  },
  
  // Ticket Priority
  TICKET_PRIORITY: {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    URGENT: 'urgent'
  },
  
  // Payroll Status
  PAYROLL_STATUS: {
    DRAFT: 'draft',
    PENDING: 'pending',
    APPROVED: 'approved',
    PROCESSED: 'processed',
    PAID: 'paid'
  },
  
  // Notification Types
  NOTIFICATION_TYPES: {
    PAYROLL: 'payroll',
    LEAVE: 'leave',
    ATTENDANCE: 'attendance',
    PF_ESIC: 'pf_esic',
    TICKET: 'ticket',
    ALERT: 'alert',
    REMINDER: 'reminder'
  }
};
