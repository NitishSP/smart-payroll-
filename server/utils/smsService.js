const twilio = require('twilio');

// Initialize Twilio client
let twilioClient = null;

const getTwilioClient = () => {
  if (!twilioClient && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
  return twilioClient;
};

// Send SMS
exports.sendSMS = async (to, message) => {
  try {
    const client = getTwilioClient();
    
    if (!client) {
      console.log('Twilio not configured. SMS not sent.');
      return { success: false, error: 'Twilio not configured' };
    }
    
    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    });
    
    console.log('SMS sent:', result.sid);
    return {
      success: true,
      messageId: result.sid
    };
  } catch (error) {
    console.error('SMS sending failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Send WhatsApp message
exports.sendWhatsApp = async (to, message) => {
  try {
    const client = getTwilioClient();
    
    if (!client) {
      console.log('Twilio not configured. WhatsApp message not sent.');
      return { success: false, error: 'Twilio not configured' };
    }
    
    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886',
      to: `whatsapp:${to}`
    });
    
    console.log('WhatsApp message sent:', result.sid);
    return {
      success: true,
      messageId: result.sid
    };
  } catch (error) {
    console.error('WhatsApp sending failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Send payslip SMS notification
exports.sendPayslipSMS = async (phone, employeeName, month, year) => {
  const message = `Dear ${employeeName}, your payslip for ${month}/${year} is now available. Please check your email or login to the portal to view it.`;
  return await this.sendSMS(phone, message);
};

// Send leave status SMS
exports.sendLeaveStatusSMS = async (phone, employeeName, status, leaveType) => {
  const message = `Dear ${employeeName}, your ${leaveType} leave request has been ${status}.`;
  return await this.sendSMS(phone, message);
};

// Send attendance reminder SMS
exports.sendAttendanceReminderSMS = async (phone, employeeName) => {
  const message = `Dear ${employeeName}, please remember to mark your attendance for today.`;
  return await this.sendSMS(phone, message);
};

// Send PF/ESIC reminder SMS
exports.sendPfEsicReminderSMS = async (phone, month, year, type) => {
  const message = `Reminder: ${type} filing for ${month}/${year} is due soon. Please complete the process.`;
  return await this.sendSMS(phone, message);
};
