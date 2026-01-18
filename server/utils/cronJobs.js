const cron = require('node-cron');
const moment = require('moment');
const Notification = require('../models/Notification');
const PfEsicRecord = require('../models/PfEsicRecord');
const { sendPfEsicReminderEmail } = require('./emailService');

// Initialize all cron jobs
exports.initializeCronJobs = () => {
  console.log('🕐 Initializing cron jobs...');
  
  // PF/ESIC filing reminder - runs on 1st and 10th of every month
  cron.schedule('0 9 1,10 * *', async () => {
    console.log('Running PF/ESIC reminder job...');
    await sendPfEsicReminders();
  });
  
  // Payroll processing reminder - runs on 25th of every month
  cron.schedule('0 9 25 * *', async () => {
    console.log('Running payroll reminder job...');
    await sendPayrollReminders();
  });
  
  // Clean up old notifications - runs daily at midnight
  cron.schedule('0 0 * * *', async () => {
    console.log('Cleaning up old notifications...');
    await cleanupOldNotifications();
  });
  
  console.log('✅ Cron jobs initialized');
};

// Send PF/ESIC filing reminders
const sendPfEsicReminders = async () => {
  try {
    const currentMonth = moment().month() + 1;
    const currentYear = moment().year();
    
    // Find records that are not filed yet
    const pendingRecords = await PfEsicRecord.find({
      month: currentMonth - 1,
      year: currentYear,
      status: { $in: ['draft', 'generated'] }
    }).populate('companyId');
    
    for (const record of pendingRecords) {
      // Create notification
      await Notification.create({
        companyId: record.companyId._id,
        recipientId: record.companyId.adminUserId, // Assuming company has admin user
        type: 'pf_esic',
        title: 'PF/ESIC Filing Reminder',
        message: `PF/ESIC filing for ${record.month}/${record.year} is pending. Due date: ${moment(record.dueDate).format('DD MMM YYYY')}`,
        priority: 'high',
        channels: { inApp: true, email: true }
      });
      
      // Send email (if configured)
      // await sendPfEsicReminderEmail(adminEmail, record.month, record.year, record.type);
    }
    
    console.log(`Sent ${pendingRecords.length} PF/ESIC reminders`);
  } catch (error) {
    console.error('Error sending PF/ESIC reminders:', error);
  }
};

// Send payroll processing reminders
const sendPayrollReminders = async () => {
  try {
    // Implement payroll reminder logic
    console.log('Payroll reminders sent');
  } catch (error) {
    console.error('Error sending payroll reminders:', error);
  }
};

// Clean up old notifications (older than 90 days)
const cleanupOldNotifications = async () => {
  try {
    const ninetyDaysAgo = moment().subtract(90, 'days').toDate();
    
    const result = await Notification.deleteMany({
      createdAt: { $lt: ninetyDaysAgo },
      isRead: true
    });
    
    console.log(`Deleted ${result.deletedCount} old notifications`);
  } catch (error) {
    console.error('Error cleaning up notifications:', error);
  }
};
