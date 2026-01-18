const nodemailer = require('nodemailer');
const config = require('../config/constants');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter(config.EMAIL_CONFIG);
};

// Send email
exports.sendEmail = async (options) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: config.EMAIL_FROM || process.env.EMAIL_FROM,
      to: options.to,
      subject: options.subject,
      html: options.html || options.text,
      text: options.text,
      attachments: options.attachments || []
    };
    
    const info = await transporter.sendMail(mailOptions);
    
    console.log('Email sent:', info.messageId);
    return {
      success: true,
      messageId: info.messageId
    };
  } catch (error) {
    console.error('Email sending failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Send payslip email
exports.sendPayslipEmail = async (employee, payslipPath, month, year) => {
  const subject = `Payslip for ${month}/${year}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Payslip for ${month}/${year}</h2>
      <p>Dear ${employee.personalInfo.firstName} ${employee.personalInfo.lastName},</p>
      <p>Please find attached your payslip for ${month}/${year}.</p>
      <p>If you have any questions, please contact the HR department.</p>
      <br>
      <p>Best regards,<br>HR Department</p>
    </div>
  `;
  
  return await this.sendEmail({
    to: employee.contactInfo.personalEmail || employee.userId?.email,
    subject,
    html,
    attachments: payslipPath ? [{
      filename: `payslip_${month}_${year}.pdf`,
      path: payslipPath
    }] : []
  });
};

// Send leave status email
exports.sendLeaveStatusEmail = async (employee, leave, status) => {
  const subject = `Leave Request ${status.toUpperCase()}`;
  const statusColor = status === 'approved' ? '#4CAF50' : '#f44336';
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: ${statusColor};">Leave Request ${status.toUpperCase()}</h2>
      <p>Dear ${employee.personalInfo.firstName},</p>
      <p>Your leave request has been <strong style="color: ${statusColor};">${status}</strong>.</p>
      <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Leave Type:</strong> ${leave.leaveType}</p>
        <p><strong>From:</strong> ${new Date(leave.startDate).toLocaleDateString()}</p>
        <p><strong>To:</strong> ${new Date(leave.endDate).toLocaleDateString()}</p>
        <p><strong>Days:</strong> ${leave.numberOfDays}</p>
        ${leave.rejectionReason ? `<p><strong>Reason:</strong> ${leave.rejectionReason}</p>` : ''}
      </div>
      <p>Best regards,<br>HR Department</p>
    </div>
  `;
  
  return await this.sendEmail({
    to: employee.contactInfo.personalEmail || employee.userId?.email,
    subject,
    html
  });
};

// Send ticket notification email
exports.sendTicketNotificationEmail = async (to, ticket, message) => {
  const subject = `Ticket #${ticket.ticketNumber} - ${ticket.subject}`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Ticket Update: #${ticket.ticketNumber}</h2>
      <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Subject:</strong> ${ticket.subject}</p>
        <p><strong>Category:</strong> ${ticket.category}</p>
        <p><strong>Priority:</strong> ${ticket.priority}</p>
        <p><strong>Status:</strong> ${ticket.status}</p>
      </div>
      <p>${message}</p>
      <p>Best regards,<br>Support Team</p>
    </div>
  `;
  
  return await this.sendEmail({
    to,
    subject,
    html
  });
};

// Send PF/ESIC reminder email
exports.sendPfEsicReminderEmail = async (to, month, year, type) => {
  const subject = `Reminder: ${type} Filing for ${month}/${year}`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #ff9800;">Reminder: ${type} Filing</h2>
      <p>Dear Admin,</p>
      <p>This is a reminder that the ${type} filing for <strong>${month}/${year}</strong> is due soon.</p>
      <p>Please ensure that the ECR file is generated and uploaded to the respective portal before the due date.</p>
      <p>Best regards,<br>Payroll System</p>
    </div>
  `;
  
  return await this.sendEmail({
    to,
    subject,
    html
  });
};

// Send welcome email
exports.sendWelcomeEmail = async (employee, credentials) => {
  const subject = 'Welcome to the Organization';
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Welcome to Our Organization!</h2>
      <p>Dear ${employee.personalInfo.firstName} ${employee.personalInfo.lastName},</p>
      <p>Welcome aboard! We're excited to have you join our team.</p>
      <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Your Login Credentials:</strong></p>
        <p><strong>Email:</strong> ${credentials.email}</p>
        <p><strong>Temporary Password:</strong> ${credentials.password}</p>
      </div>
      <p><strong style="color: #f44336;">Please change your password after first login.</strong></p>
      <p>If you have any questions, feel free to contact the HR department.</p>
      <p>Best regards,<br>HR Department</p>
    </div>
  `;
  
  return await this.sendEmail({
    to: credentials.email,
    subject,
    html
  });
};
