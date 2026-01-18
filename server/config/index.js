/**
 * Centralized Configuration Management
 * Handles all environment variables and constants with environment-specific overrides
 */

require('dotenv-flow').config();

const config = {
  // Environment
  env: process.env.NODE_ENV || 'development',
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isStaging: process.env.NODE_ENV === 'staging',
  
  // Server
  port: parseInt(process.env.PORT) || 5000,
  apiVersion: process.env.API_VERSION || 'v1',
  
  // Database
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_payroll_system',
    options: {
      maxPoolSize: process.env.NODE_ENV === 'production' ? 50 : 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    }
  },
  
  // JWT
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRE || '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRE || '30d',
    cookieExpire: parseInt(process.env.JWT_COOKIE_EXPIRE) || 7
  },
  
  // Email
  email: {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true' || false,
    user: process.env.EMAIL_USER,
    password: process.env.EMAIL_PASSWORD,
    from: process.env.EMAIL_FROM || 'noreply@smartpayroll.com'
  },
  
  // SMS/WhatsApp (Twilio)
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    phoneNumber: process.env.TWILIO_PHONE_NUMBER,
    whatsappNumber: process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886'
  },
  
  // File Upload (URL-based - Frontend handles cloud upload)
  fileUpload: {
    maxSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880, // 5MB
    allowedImageTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    allowedDocTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    allowedFileTypes: /jpeg|jpg|png|gif|webp|pdf|doc|docx|xls|xlsx|csv/
  },
  
  // PF/ESIC Configuration
  payroll: {
    pfEmployeeRate: parseFloat(process.env.PF_EMPLOYEE_RATE) || 0.12,
    pfEmployerRate: parseFloat(process.env.PF_EMPLOYER_RATE) || 0.12,
    pfWageCeiling: parseInt(process.env.PF_WAGE_CEILING) || 15000,
    esicEmployeeRate: parseFloat(process.env.ESIC_EMPLOYEE_RATE) || 0.0075,
    esicEmployerRate: parseFloat(process.env.ESIC_EMPLOYER_RATE) || 0.0325,
    esicWageCeiling: parseInt(process.env.ESIC_WAGE_CEILING) || 21000,
    professionalTax: parseInt(process.env.PROFESSIONAL_TAX_LIMIT) || 200
  },
  
  // Attendance
  attendance: {
    geofenceRadius: parseInt(process.env.GEOFENCE_RADIUS) || 200, // meters
    lateMarkThreshold: parseInt(process.env.LATE_MARK_THRESHOLD) || 15, // minutes
    halfDayThreshold: parseInt(process.env.HALF_DAY_THRESHOLD) || 4, // hours
    fullDayThreshold: parseInt(process.env.FULL_DAY_THRESHOLD) || 8 // hours
  },
  
  // Security
  security: {
    rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW) || 15 * 60 * 1000, // 15 minutes
    rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX) || 100,
    bcryptSaltRounds: parseInt(process.env.BCRYPT_ROUNDS) || 12,
    corsOrigin: process.env.CORS_ORIGIN || '*',
    enableCors: process.env.ENABLE_CORS !== 'false'
  },
  
  // Cron Jobs
  cron: {
    enabled: process.env.ENABLE_CRON_JOBS !== 'false',
    pfEsicReminderDay1: process.env.PF_ESIC_REMINDER_DAY_1 || '1', // 1st of month
    pfEsicReminderDay2: process.env.PF_ESIC_REMINDER_DAY_2 || '10', // 10th of month
    payrollReminderDay: process.env.PAYROLL_REMINDER_DAY || '25' // 25th of month
  },
  
  // Pagination
  pagination: {
    defaultPage: 1,
    defaultLimit: parseInt(process.env.DEFAULT_PAGE_LIMIT) || 20,
    maxLimit: parseInt(process.env.MAX_PAGE_LIMIT) || 100
  },
  
  // Frontend URL (for email links, etc.)
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  
  // Feature Flags
  features: {
    enableNotifications: process.env.ENABLE_NOTIFICATIONS !== 'false',
    enableEmailNotifications: process.env.ENABLE_EMAIL !== 'false',
    enableSmsNotifications: process.env.ENABLE_SMS === 'true',
    enableWhatsappNotifications: process.env.ENABLE_WHATSAPP === 'true',
    enableBiometric: process.env.ENABLE_BIOMETRIC === 'true',
    enable2FA: process.env.ENABLE_2FA === 'true'
  }
};

// Validation - Ensure critical configs exist in production
if (config.isProduction) {
  const requiredConfigs = [
    'jwt.secret',
    'jwt.refreshSecret',
    'database.uri',
    'email.user',
    'email.password'
  ];
  
  const missing = requiredConfigs.filter(path => {
    const value = path.split('.').reduce((obj, key) => obj?.[key], config);
    return !value;
  });
  
  if (missing.length > 0) {
    console.error('❌ Missing required production configurations:', missing);
    process.exit(1);
  }
}

// Application Constants
config.constants = {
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
    MATERNITY: 'maternity',
    PATERNITY: 'paternity',
    UNPAID: 'unpaid',
    COMP_OFF: 'comp_off'
  },
  
  // Leave Status
  LEAVE_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    CANCELLED: 'cancelled'
  },
  
  // Payroll Status
  PAYROLL_STATUS: {
    DRAFT: 'draft',
    PROCESSED: 'processed',
    APPROVED: 'approved',
    PAID: 'paid',
    ON_HOLD: 'on_hold'
  },
  
  // Ticket Categories
  TICKET_CATEGORIES: {
    SALARY: 'salary',
    PF: 'pf',
    ESIC: 'esic',
    TAX: 'tax',
    ATTENDANCE: 'attendance',
    LEAVE: 'leave',
    TECHNICAL: 'technical',
    OTHER: 'other'
  },
  
  // Ticket Priority
  TICKET_PRIORITY: {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    URGENT: 'urgent'
  },
  
  // Ticket Status
  TICKET_STATUS: {
    OPEN: 'open',
    IN_PROGRESS: 'in_progress',
    WAITING: 'waiting',
    RESOLVED: 'resolved',
    CLOSED: 'closed'
  },
  
  // Notification Types
  NOTIFICATION_TYPES: {
    PAYSLIP: 'payslip',
    LEAVE_STATUS: 'leave_status',
    TICKET_UPDATE: 'ticket_update',
    PF_ESIC_REMINDER: 'pf_esic_reminder',
    PAYROLL_REMINDER: 'payroll_reminder',
    ATTENDANCE_ALERT: 'attendance_alert',
    SYSTEM: 'system'
  }
};

module.exports = config;
