import { SettingsFormTemplate } from './SettingsFormTemplate';
import type { TaxSettings, AttendanceSettings, LeaveSettings, PayrollSettings, BonusSettings, NotificationSettings, ComplianceSettings } from '@/api/settings.api';

export function TaxSettingsForm({ settings }: { settings: TaxSettings }) {
  return (
    <SettingsFormTemplate
      title="Tax Configuration"
      description="Configure professional tax and TDS settings"
      settings={settings}
      updateFn="updateTax"
      fields={[
        { name: 'professionalTaxAmount', label: 'Professional Tax Amount (₹)', type: 'number' },
        { name: 'professionalTaxApplicable', label: 'Professional Tax Applicable', type: 'boolean' },
        { name: 'tdsApplicable', label: 'TDS Applicable', type: 'boolean' },
        { name: 'tdsThreshold', label: 'TDS Threshold (₹)', type: 'number' },
      ]}
    />
  );
}

export function AttendanceSettingsForm({ settings }: { settings: AttendanceSettings }) {
  return (
    <SettingsFormTemplate
      title="Attendance Configuration"
      description="Configure attendance rules, late marks, and overtime"
      settings={settings}
      updateFn="updateAttendance"
      fields={[
        { name: 'lateMarkThresholdMinutes', label: 'Late Mark Threshold (Minutes)', type: 'number' },
        { name: 'lateMarkPenaltyAmount', label: 'Late Mark Penalty (₹)', type: 'number' },
        { name: 'halfDayThresholdHours', label: 'Half Day Threshold (Hours)', type: 'number' },
        { name: 'fullDayMinimumHours', label: 'Full Day Minimum Hours', type: 'number' },
        { name: 'overtimeEnabled', label: 'Overtime Enabled', type: 'boolean' },
        { name: 'overtimeRateMultiplier', label: 'Overtime Rate Multiplier', type: 'number', step: '0.1' },
        { name: 'geofenceEnabled', label: 'Geofence Enabled', type: 'boolean' },
        { name: 'geofenceRadiusMeters', label: 'Geofence Radius (Meters)', type: 'number' },
      ]}
    />
  );
}

export function LeaveSettingsForm({ settings }: { settings: LeaveSettings }) {
  return (
    <SettingsFormTemplate
      title="Leave Configuration"
      description="Configure leave quotas, carry forward, and encashment rules"
      settings={settings}
      updateFn="updateLeave"
      fields={[
        { name: 'casualLeavePerYear', label: 'Casual Leave per Year (Days)', type: 'number' },
        { name: 'sickLeavePerYear', label: 'Sick Leave per Year (Days)', type: 'number' },
        { name: 'earnedLeavePerYear', label: 'Earned Leave per Year (Days)', type: 'number' },
        { name: 'maternityLeaveDays', label: 'Maternity Leave (Days)', type: 'number' },
        { name: 'paternityLeaveDays', label: 'Paternity Leave (Days)', type: 'number' },
        { name: 'carryForwardEnabled', label: 'Carry Forward Enabled', type: 'boolean' },
        { name: 'maxCarryForwardDays', label: 'Max Carry Forward (Days)', type: 'number' },
        { name: 'encashmentEnabled', label: 'Encashment Enabled', type: 'boolean' },
        { name: 'maxEncashmentDays', label: 'Max Encashment (Days)', type: 'number' },
      ]}
    />
  );
}

export function PayrollSettingsForm({ settings }: { settings: PayrollSettings }) {
  return (
    <SettingsFormTemplate
      title="Payroll Configuration"
      description="Configure payroll processing, payment mode, and automation"
      settings={settings}
      updateFn="updatePayroll"
      fields={[
        { name: 'payrollCycleDay', label: 'Payroll Cycle Day (1-31)', type: 'number' },
        { name: 'payrollProcessingDay', label: 'Payroll Processing Day (1-31)', type: 'number' },
        { name: 'salaryPaymentMode', label: 'Salary Payment Mode', type: 'select', options: ['bank_transfer', 'cash', 'cheque', 'mixed'] },
        { name: 'autoGeneratePayslips', label: 'Auto Generate Payslips', type: 'boolean' },
        { name: 'autoSendPayslipEmails', label: 'Auto Send Payslip Emails', type: 'boolean' },
        { name: 'includeEmployerContributionsInCTC', label: 'Include Employer Contributions in CTC', type: 'boolean' },
      ]}
    />
  );
}

export function BonusSettingsForm({ settings }: { settings: BonusSettings }) {
  return (
    <SettingsFormTemplate
      title="Bonus Configuration"
      description="Configure annual bonus, performance bonus, and festival bonus"
      settings={settings}
      updateFn="updateBonus"
      fields={[
        { name: 'annualBonusEnabled', label: 'Annual Bonus Enabled', type: 'boolean' },
        { name: 'annualBonusPercentage', label: 'Annual Bonus Percentage (%)', type: 'number', step: '0.01' },
        { name: 'performanceBonusEnabled', label: 'Performance Bonus Enabled', type: 'boolean' },
        { name: 'festivalBonusEnabled', label: 'Festival Bonus Enabled', type: 'boolean' },
      ]}
    />
  );
}

export function NotificationSettingsForm({ settings }: { settings: NotificationSettings }) {
  return (
    <SettingsFormTemplate
      title="Notification Configuration"
      description="Configure email, SMS, and WhatsApp notifications"
      settings={settings}
      updateFn="updateNotification"
      fields={[
        { name: 'emailNotificationsEnabled', label: 'Email Notifications Enabled', type: 'boolean' },
        { name: 'smsNotificationsEnabled', label: 'SMS Notifications Enabled', type: 'boolean' },
        { name: 'whatsappNotificationsEnabled', label: 'WhatsApp Notifications Enabled', type: 'boolean' },
        { name: 'notifyOnLeaveApplication', label: 'Notify on Leave Application', type: 'boolean' },
        { name: 'notifyOnPayrollGeneration', label: 'Notify on Payroll Generation', type: 'boolean' },
        { name: 'notifyOnAttendanceRegularization', label: 'Notify on Attendance Regularization', type: 'boolean' },
      ]}
    />
  );
}

export function ComplianceSettingsForm({ settings }: { settings: ComplianceSettings }) {
  return (
    <SettingsFormTemplate
      title="Compliance Configuration"
      description="Configure labour welfare fund, minimum wages, and statutory codes"
      settings={settings}
      updateFn="updateCompliance"
      fields={[
        { name: 'labourWelfareFundApplicable', label: 'Labour Welfare Fund Applicable', type: 'boolean' },
        { name: 'labourWelfareFundAmount', label: 'Labour Welfare Fund Amount (₹)', type: 'number' },
        { name: 'minimumWages', label: 'Minimum Wages (₹)', type: 'number' },
        { name: 'providentFundCode', label: 'Provident Fund Code', type: 'text' },
        { name: 'esicCode', label: 'ESIC Code', type: 'text' },
        { name: 'panNumber', label: 'PAN Number', type: 'text' },
        { name: 'tanNumber', label: 'TAN Number', type: 'text' },
      ]}
    />
  );
}
