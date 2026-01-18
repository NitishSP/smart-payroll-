import axios from './axios';

export interface PfEsicSettings {
  pfEmployeeRate: number;
  pfEmployerRate: number;
  pfWageCeiling: number;
  esicEmployeeRate: number;
  esicEmployerRate: number;
  esicWageCeiling: number;
  pfApplicableFromDay1: boolean;
  esicApplicableFromDay1: boolean;
}

export interface SalaryComponentSettings {
  hraPercentage: number;
  conveyanceAllowance: number;
  medicalAllowancePercentage: number;
  specialAllowancePercentage: number;
  gratuityPercentage: number;
}

export interface TaxSettings {
  professionalTaxAmount: number;
  professionalTaxApplicable: boolean;
  tdsApplicable: boolean;
  tdsThreshold: number;
}

export interface AttendanceSettings {
  lateMarkThresholdMinutes: number;
  lateMarkPenaltyAmount: number;
  halfDayThresholdHours: number;
  fullDayMinimumHours: number;
  overtimeEnabled: boolean;
  overtimeRateMultiplier: number;
  geofenceEnabled: boolean;
  geofenceRadiusMeters: number;
}

export interface LeaveSettings {
  casualLeavePerYear: number;
  sickLeavePerYear: number;
  earnedLeavePerYear: number;
  maternityLeaveDays: number;
  paternityLeaveDays: number;
  carryForwardEnabled: boolean;
  maxCarryForwardDays: number;
  encashmentEnabled: boolean;
  maxEncashmentDays: number;
}

export interface PayrollSettings {
  payrollCycleDay: number;
  payrollProcessingDay: number;
  salaryPaymentMode: 'bank_transfer' | 'cash' | 'cheque' | 'mixed';
  autoGeneratePayslips: boolean;
  autoSendPayslipEmails: boolean;
  includeEmployerContributionsInCTC: boolean;
}

export interface BonusSettings {
  annualBonusEnabled: boolean;
  annualBonusPercentage: number;
  performanceBonusEnabled: boolean;
  festivalBonusEnabled: boolean;
}

export interface NotificationSettings {
  emailNotificationsEnabled: boolean;
  smsNotificationsEnabled: boolean;
  whatsappNotificationsEnabled: boolean;
  notifyOnLeaveApplication: boolean;
  notifyOnPayrollGeneration: boolean;
  notifyOnAttendanceRegularization: boolean;
}

export interface ComplianceSettings {
  labourWelfareFundApplicable: boolean;
  labourWelfareFundAmount: number;
  minimumWages: number;
  providentFundCode?: string;
  esicCode?: string;
  panNumber?: string;
  tanNumber?: string;
}

export interface CompanySettings {
  _id: string;
  companyId: string;
  pfEsicSettings: PfEsicSettings;
  salaryComponentSettings: SalaryComponentSettings;
  taxSettings: TaxSettings;
  attendanceSettings: AttendanceSettings;
  leaveSettings: LeaveSettings;
  payrollSettings: PayrollSettings;
  bonusSettings: BonusSettings;
  notificationSettings: NotificationSettings;
  complianceSettings: ComplianceSettings;
  changeHistory: ChangeHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface ChangeHistoryEntry {
  _id: string;
  modifiedBy: {
    _id: string;
    name: string;
    email: string;
  };
  modifiedAt: string;
  changes: Record<string, { old: unknown; new: unknown }>;
  reason: string;
}

export interface UpdateSettingsPayload {
  reason?: string;
  [key: string]: unknown;
}

export const settingsApi = {
  // Get all settings
  getSettings: () => axios.get<{ status: string; data: { settings: CompanySettings } }>('/settings'),

  // Get all settings (flat structure)
  getAllSettings: () => axios.get<{ status: string; data: { settings: Record<string, unknown> } }>('/settings/all'),

  // Update PF/ESIC settings
  updatePfEsicSettings: (data: Partial<PfEsicSettings> & { reason?: string }) =>
    axios.put<{ status: string; message: string; data: { settings: PfEsicSettings } }>('/settings/pf-esic', data),

  // Update salary component settings
  updateSalaryComponentSettings: (data: Partial<SalaryComponentSettings> & { reason?: string }) =>
    axios.put<{ status: string; message: string; data: { settings: SalaryComponentSettings } }>('/settings/salary-components', data),

  // Update tax settings
  updateTaxSettings: (data: Partial<TaxSettings> & { reason?: string }) =>
    axios.put<{ status: string; message: string; data: { settings: TaxSettings } }>('/settings/tax', data),

  // Update attendance settings
  updateAttendanceSettings: (data: Partial<AttendanceSettings> & { reason?: string }) =>
    axios.put<{ status: string; message: string; data: { settings: AttendanceSettings } }>('/settings/attendance', data),

  // Update leave settings
  updateLeaveSettings: (data: Partial<LeaveSettings> & { reason?: string }) =>
    axios.put<{ status: string; message: string; data: { settings: LeaveSettings } }>('/settings/leave', data),

  // Update payroll settings
  updatePayrollSettings: (data: Partial<PayrollSettings> & { reason?: string }) =>
    axios.put<{ status: string; message: string; data: { settings: PayrollSettings } }>('/settings/payroll', data),

  // Update bonus settings
  updateBonusSettings: (data: Partial<BonusSettings> & { reason?: string }) =>
    axios.put<{ status: string; message: string; data: { settings: BonusSettings } }>('/settings/bonus', data),

  // Update notification settings
  updateNotificationSettings: (data: Partial<NotificationSettings> & { reason?: string }) =>
    axios.put<{ status: string; message: string; data: { settings: NotificationSettings } }>('/settings/notifications', data),

  // Update compliance settings
  updateComplianceSettings: (data: Partial<ComplianceSettings> & { reason?: string }) =>
    axios.put<{ status: string; message: string; data: { settings: ComplianceSettings } }>('/settings/compliance', data),

  // Update all settings
  updateAllSettings: (data: Partial<CompanySettings> & { reason?: string }) =>
    axios.put<{ status: string; message: string; data: { settings: CompanySettings } }>('/settings', data),

  // Get change history
  getChangeHistory: (params?: { page?: number; limit?: number }) =>
    axios.get<{
      status: string;
      results: number;
      data: {
        history: ChangeHistoryEntry[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          pages: number;
        };
      };
    }>('/settings/history', { params }),

  // Reset to default
  resetToDefault: (data: { reason?: string }) =>
    axios.post<{ status: string; message: string; data: { settings: CompanySettings } }>('/settings/reset', data),
};
