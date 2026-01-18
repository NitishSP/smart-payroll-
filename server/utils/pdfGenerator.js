const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Ensure directory exists
const ensureDirectoryExists = (directory) => {
  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }
};

// Generate Payslip PDF
exports.generatePayslipPDF = async (payroll, employee, company) => {
  return new Promise((resolve, reject) => {
    try {
      // Create directory if not exists
      const pdfDir = 'uploads/payslips';
      ensureDirectoryExists(pdfDir);
      
      const fileName = `payslip_${employee.employeeCode}_${payroll.month}_${payroll.year}.pdf`;
      const filePath = path.join(pdfDir, fileName);
      
      // Create PDF document
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      
      // Pipe to file
      const writeStream = fs.createWriteStream(filePath);
      doc.pipe(writeStream);
      
      // Company Header
      doc.fontSize(20).text(company.name, { align: 'center' });
      doc.fontSize(10).text(company.address.street + ', ' + company.address.city, { align: 'center' });
      doc.moveDown();
      
      // Title
      doc.fontSize(16).text('SALARY SLIP', { align: 'center', underline: true });
      doc.fontSize(12).text(`For the month of ${getMonthName(payroll.month)} ${payroll.year}`, { align: 'center' });
      doc.moveDown(2);
      
      // Employee Details
      doc.fontSize(10);
      const leftColumn = 50;
      const rightColumn = 320;
      let yPosition = doc.y;
      
      doc.text(`Employee Code: ${employee.employeeCode}`, leftColumn, yPosition);
      doc.text(`Employee Name: ${employee.personalInfo.firstName} ${employee.personalInfo.lastName}`, leftColumn, yPosition + 15);
      doc.text(`Designation: ${employee.employmentDetails.designation}`, leftColumn, yPosition + 30);
      doc.text(`Department: ${employee.employmentDetails.department}`, leftColumn, yPosition + 45);
      doc.text(`Date of Joining: ${new Date(employee.employmentDetails.joiningDate).toLocaleDateString()}`, leftColumn, yPosition + 60);
      
      doc.text(`PAN: ${employee.taxDetails.panNumber || 'N/A'}`, rightColumn, yPosition);
      doc.text(`UAN: ${employee.pfDetails.uanNumber || 'N/A'}`, rightColumn, yPosition + 15);
      doc.text(`Bank A/C: ${employee.bankDetails.accountNumber || 'N/A'}`, rightColumn, yPosition + 30);
      doc.text(`Pay Days: ${payroll.attendanceSummary.presentDays}`, rightColumn, yPosition + 45);
      doc.text(`LOP Days: ${payroll.attendanceSummary.unpaidLeaveDays}`, rightColumn, yPosition + 60);
      
      doc.moveDown(5);
      
      // Salary Details Table
      const tableTop = doc.y + 20;
      doc.fontSize(11);
      
      // Table Headers
      doc.rect(leftColumn, tableTop, 495, 25).stroke();
      doc.text('EARNINGS', leftColumn + 10, tableTop + 8);
      doc.text('AMOUNT', leftColumn + 200, tableTop + 8);
      doc.text('DEDUCTIONS', leftColumn + 270, tableTop + 8);
      doc.text('AMOUNT', leftColumn + 440, tableTop + 8);
      
      // Table Content
      let yPos = tableTop + 30;
      const lineHeight = 20;
      
      // Earnings
      const earnings = [
        { label: 'Basic Salary', amount: payroll.earnings.basic },
        { label: 'HRA', amount: payroll.earnings.hra },
        { label: 'Conveyance', amount: payroll.earnings.conveyance },
        { label: 'Medical Allowance', amount: payroll.earnings.medicalAllowance },
        { label: 'Special Allowance', amount: payroll.earnings.specialAllowance },
        { label: 'Overtime Pay', amount: payroll.earnings.overtimePay },
        { label: 'Bonus', amount: payroll.earnings.bonus },
        { label: 'Incentive', amount: payroll.earnings.incentive },
        { label: 'Arrears', amount: payroll.earnings.arrears },
      ];
      
      // Add other allowances if any
      if (payroll.earnings.otherAllowances && payroll.earnings.otherAllowances.length > 0) {
        payroll.earnings.otherAllowances.forEach(allowance => {
          if (allowance.amount > 0) {
            earnings.push({ label: allowance.name, amount: allowance.amount });
          }
        });
      }
      
      // Deductions
      const deductions = [
        { label: 'PF Employee', amount: payroll.deductions.pfEmployee },
        { label: 'ESIC Employee', amount: payroll.deductions.esicEmployee },
        { label: 'Professional Tax', amount: payroll.deductions.professionalTax },
        { label: 'TDS', amount: payroll.deductions.tds },
        { label: 'Loan Repayment', amount: payroll.deductions.loanRepayment },
        { label: 'Advance Deduction', amount: payroll.deductions.advanceDeduction },
        { label: 'Late Mark Penalty', amount: payroll.deductions.lateDeduction },
        { label: 'Absent Deduction', amount: payroll.deductions.absentDeduction },
      ];
      
      // Add other deductions if any
      if (payroll.deductions.otherDeductions && payroll.deductions.otherDeductions.length > 0) {
        payroll.deductions.otherDeductions.forEach(deduction => {
          if (deduction.amount > 0) {
            deductions.push({ label: deduction.name, amount: deduction.amount });
          }
        });
      }
      
      const maxRows = Math.max(earnings.length, deductions.length);
      
      for (let i = 0; i < maxRows; i++) {
        // Draw row
        doc.rect(leftColumn, yPos - 5, 495, lineHeight).stroke();
        
        // Earnings
        if (i < earnings.length && earnings[i].amount > 0) {
          doc.text(earnings[i].label, leftColumn + 10, yPos);
          doc.text(earnings[i].amount.toFixed(2), leftColumn + 200, yPos);
        }
        
        // Deductions
        if (i < deductions.length && deductions[i].amount > 0) {
          doc.text(deductions[i].label, leftColumn + 270, yPos);
          doc.text(deductions[i].amount.toFixed(2), leftColumn + 440, yPos);
        }
        
        yPos += lineHeight;
      }
      
      // Totals
      doc.fontSize(12).fillColor('black');
      doc.rect(leftColumn, yPos - 5, 495, 25).stroke();
      doc.text('GROSS EARNINGS', leftColumn + 10, yPos + 3, { bold: true });
      doc.text(payroll.grossEarnings.toFixed(2), leftColumn + 200, yPos + 3);
      doc.text('TOTAL DEDUCTIONS', leftColumn + 270, yPos + 3, { bold: true });
      doc.text(payroll.totalDeductions.toFixed(2), leftColumn + 440, yPos + 3);
      
      yPos += 30;
      
      // Net Pay
      doc.fontSize(14).fillColor('green');
      doc.rect(leftColumn, yPos, 495, 30).fillAndStroke('#e8f5e9', '#000');
      doc.fillColor('black').text('NET PAY', leftColumn + 10, yPos + 8, { bold: true });
      doc.text('₹ ' + payroll.netPay.toFixed(2), leftColumn + 400, yPos + 8, { bold: true });
      
      yPos += 45;
      
      // Net Pay in Words
      doc.fontSize(10).fillColor('black');
      doc.text(`Amount in words: ${numberToWords(payroll.netPay)} Rupees Only`, leftColumn, yPos);
      
      doc.moveDown(2);
      
      // Footer
      doc.fontSize(9).text('This is a computer-generated document and does not require a signature.', { align: 'center' });
      
      // Finalize PDF
      doc.end();
      
      writeStream.on('finish', () => {
        resolve(filePath);
      });
      
      writeStream.on('error', (error) => {
        reject(error);
      });
      
    } catch (error) {
      reject(error);
    }
  });
};

// Helper function to get month name
const getMonthName = (month) => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
                  'July', 'August', 'September', 'October', 'November', 'December'];
  return months[month - 1];
};

// Helper function to convert number to words
const numberToWords = (num) => {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  
  if (num === 0) return 'Zero';
  
  let words = '';
  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const hundred = Math.floor((num % 1000) / 100);
  const remainder = Math.floor(num % 100);
  
  if (crore) words += convertTwoDigit(crore) + ' Crore ';
  if (lakh) words += convertTwoDigit(lakh) + ' Lakh ';
  if (thousand) words += convertTwoDigit(thousand) + ' Thousand ';
  if (hundred) words += ones[hundred] + ' Hundred ';
  if (remainder) {
    if (remainder < 10) {
      words += ones[remainder];
    } else if (remainder < 20) {
      words += teens[remainder - 10];
    } else {
      words += tens[Math.floor(remainder / 10)] + ' ' + ones[remainder % 10];
    }
  }
  
  return words.trim();
};

const convertTwoDigit = (num) => {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  
  if (num < 10) return ones[num];
  if (num < 20) return teens[num - 10];
  return tens[Math.floor(num / 10)] + ' ' + ones[num % 10];
};
