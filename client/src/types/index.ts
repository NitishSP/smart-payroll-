// Base API Response Types
export interface ApiResponse<T = unknown> {
  status: 'success' | 'error';
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  status: 'success';
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    limit: number;
  };
}

// User & Auth Types
export interface User {
  _id: string;
  email: string;
  role: 'super_admin' | 'admin' | 'hr' | 'manager' | 'employee';
  permissions: string[];
  companyId: string | Company;
  employeeId?: string | Employee;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResponse {
  status: 'success';
  data: {
    user: User;
    token: string;
    refreshToken: string;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  role: string;
  companyId?: string;
}

// Company Types
export interface Company {
  _id: string;
  name: string;
  industry: string;
  employeeCount: number;
  registrationNumber: string;
  pfNumber?: string;
  esicNumber?: string;
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  contactPerson: {
    name: string;
    email: string;
    phone: string;
  };
  logo?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Employee Types
export interface Employee {
  _id: string;
  employeeCode: string;
  companyId: string | Company;
  status: 'active' | 'inactive' | 'terminated';
  
  personalInfo: {
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    gender: 'male' | 'female' | 'other';
    maritalStatus: 'single' | 'married' | 'divorced' | 'widowed';
    bloodGroup?: string;
    fatherName?: string;
    motherName?: string;
    nationality: string;
  };
  
  contactInfo: {
    personalEmail: string;
    phone: string;
    alternatePhone?: string;
    emergencyContact: {
      name: string;
      relationship: string;
      phone: string;
    };
  };
  
  address: {
    current: {
      street: string;
      city: string;
      state: string;
      pincode: string;
      country: string;
    };
    permanent: {
      street?: string;
      city?: string;
      state?: string;
      pincode?: string;
      country: string;
    };
    sameAsCurrent: boolean;
  };
  
  employmentDetails: {
    designation: string;
    department: string;
    joiningDate: string;
    confirmationDate?: string;
    employmentType: 'permanent' | 'contract' | 'intern' | 'temporary';
    workLocation: string;
    probationPeriod?: number;
    noticePeriod?: number;
  };
  
  salaryDetails: {
    basic: number;
    hra: number;
    conveyance: number;
    medicalAllowance: number;
    specialAllowance: number;
    otherAllowances: any[];
    paymentMode: 'bank_transfer' | 'cash' | 'cheque';
    grossSalary: number;
    effectiveFrom?: string;
  };
  
  bankDetails: {
    accountHolderName: string;
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    branch: string;
    accountType: 'savings' | 'current';
  };
  
  pfDetails?: {
    uanNumber: string;
    pfNumber?: string;
    pfApplicable: boolean;
    pfJoiningDate?: string;
  };
  
  esicDetails?: {
    esicNumber?: string;
    esicApplicable: boolean;
    dispensary?: string;
  };
  
  taxDetails?: {
    panNumber: string;
    aadharNumber?: string;
    taxRegime: 'old' | 'new';
  };
  
  leaveBalance?: {
    casual: number;
    sick: number;
    earned: number;
    unpaid: number;
    maternity: number;
    paternity: number;
  };
  
  documents: any[];
  userId?: {
    _id: string;
    email: string;
    role: string;
    isActive: boolean;
  };
  
  // Computed fields
  fullName?: string;
  age?: number;
  id?: string;
  
  // Legacy flat fields for backward compatibility
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  dateOfBirth?: Date;
  gender?: 'male' | 'female' | 'other';
  maritalStatus?: 'single' | 'married' | 'divorced' | 'widowed';
  bloodGroup?: string;
  profilePicture?: string;
  department?: string;
  designation?: string;
  joiningDate?: Date;
  employmentType?: 'full_time' | 'part_time' | 'contract' | 'intern';
  workLocation?: string;
  reportingTo?: string | Employee;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
    email?: string;
  };
  bankDetails2?: {
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    branchName: string;
    accountHolderName: string;
  };
  salary?: {
    basic: number;
    hra: number;
    conveyance: number;
    medicalAllowance: number;
    specialAllowance: number;
    otherAllowances: number;
    grossSalary: number;
    pfDeduction: number;
    esicDeduction: number;
    professionalTax: number;
    incomeTax: number;
    otherDeductions: number;
    netSalary: number;
  };
  isActive?: boolean;
  exitDate?: Date;
  exitReason?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

// Attendance Types
export interface Attendance {
  _id: string;
  employeeId: string | Employee;
  companyId: string | Company;
  date: Date;
  clockIn?: {
    time?: Date | string;
    location?: {
      type: string;
      coordinates?: [number, number];
    };
  };
  clockOut?: {
    time?: Date | string;
    location?: {
      type: string;
      coordinates?: [number, number];
    };
  };
  status: 'present' | 'absent' | 'half_day' | 'leave' | 'holiday' | 'week_off';
  workingHours?: number;
  overtimeHours?: number;
  isLate?: boolean;
  lateByMinutes?: number;
  earlyDepartureMinutes?: number;
  totalBreakTime?: number;
  isManual?: boolean;
  biometricVerified?: boolean;
  isWithinGeofence?: boolean;
  breaks?: unknown[];
  remarks?: string;
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  approvedBy?: string | User;
  createdAt?: Date;
  updatedAt?: Date;
  
  // Legacy flat fields for backward compatibility
  checkIn?: Date;
  checkOut?: Date;
  overtime?: number;
  lateMinutes?: number;
  isManualEntry?: boolean;
  location?: {
    checkIn?: { latitude: number; longitude: number; address?: string };
    checkOut?: { latitude: number; longitude: number; address?: string };
  };
}

// Leave Types
export interface Leave {
  _id: string;
  employeeId: string | Employee;
  companyId: string | Company;
  leaveType: 'casual' | 'sick' | 'earned' | 'unpaid' | 'maternity' | 'paternity';
  startDate: Date;
  endDate: Date;
  numberOfDays: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  approvedBy?: string | User;
  approvedDate?: Date;
  rejectionReason?: string;
  documents?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface LeaveBalance {
  employeeId: string;
  companyId: string;
  year: number;
  casual: { total: number; used: number; balance: number };
  sick: { total: number; used: number; balance: number };
  earned: { total: number; used: number; balance: number };
  unpaid: { total: number; used: number; balance: number };
  maternity: { total: number; used: number; balance: number };
  paternity: { total: number; used: number; balance: number };
}

// Payroll Types
export interface PayrollRecord {
  _id?: string;
  employeeId: string | Employee;
  companyId: string | Company;
  month: number;
  year: number;
  
  attendanceSummary: {
    totalDays: number;
    presentDays: number;
    absentDays: number;
    paidLeaveDays: number;
    unpaidLeaveDays: number;
    weekOffDays: number;
    holidays: number;
    halfDays: number;
    lateMarks: number;
    overtimeHours: number;
  };
  
  earnings: {
    basic: number;
    hra: number;
    conveyance: number;
    medicalAllowance: number;
    specialAllowance: number;
    otherAllowances: Array<{ name: string; amount: number }>;
    overtimePay: number;
    bonus: number;
    incentive: number;
    arrears: number;
  };
  
  deductions: {
    pfEmployee: number;
    esicEmployee: number;
    professionalTax: number;
    tds: number;
    loanRepayment: number;
    advanceDeduction: number;
    lateDeduction: number;
    absentDeduction: number;
    otherDeductions: Array<{ name: string; amount: number }>;
  };
  
  employerContributions: {
    pfEmployer: number;
    esicEmployer: number;
    gratuity: number;
  };
  
  grossEarnings: number;
  totalDeductions: number;
  netPay: number;
  ctc: number;
  
  status: 'draft' | 'processed' | 'approved' | 'paid';
  processedBy?: string | User;
  processedDate?: Date;
  approvedBy?: string | User;
  approvedDate?: Date;
  paidBy?: string | User;
  paidDate?: Date;
  paymentMode?: 'bank_transfer' | 'cash' | 'cheque' | 'upi';
  
  payslipGenerated: boolean;
  emailSent: boolean;
  isRevised: boolean;
  revisionReason?: string;
  remarks?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

// PF/ESIC Types
export interface PfEsicRecord {
  _id: string;
  companyId: string | Company;
  month: number;
  year: number;
  type: 'PF' | 'ESIC' | 'BOTH';
  
  summary: {
    totalEmployees: number;
    pfEmployees: number;
    totalPfWages: number;
    totalPfEmployeeContribution: number;
    totalPfEmployerContribution: number;
    totalPfAmount: number;
    esicEmployees: number;
    totalEsicWages: number;
    totalEsicEmployeeContribution: number;
    totalEsicEmployerContribution: number;
    totalEsicAmount: number;
  };
  
  employeeRecords: Array<{
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    uanNumber?: string;
    pfNumber?: string;
    esicNumber?: string;
    workingDays: number;
    pfApplicable: boolean;
    esicApplicable: boolean;
    pfWages?: number;
    pfEmployeeContribution?: number;
    pfEmployerContribution?: number;
    pfTotal?: number;
    esicWages?: number;
    esicEmployeeContribution?: number;
    esicEmployerContribution?: number;
    esicTotal?: number;
  }>;
  
  ecrGenerated: boolean;
  ecrGeneratedDate?: Date;
  uploadStatus: 'pending' | 'uploaded' | 'failed';
  uploadDate?: Date;
  dueDate?: Date;
  
  challanPaid?: boolean;
  challanPaidDate?: Date;
  challanAmount?: number;
  challanNumber?: string;
  
  status: 'draft' | 'generated' | 'uploaded' | 'paid';
  notificationSent: boolean;
  remindersSent: Date[];
  
  createdAt: Date;
  updatedAt: Date;
}

// Ticket Types
export interface Ticket {
  _id: string;
  employeeId: string | Employee;
  companyId: string | Company;
  category: 'payroll' | 'leave' | 'attendance' | 'pf_esic' | 'general' | 'technical' | 'other';
  subject: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  attachments?: string[];
  
  assignedTo?: string | User;
  resolvedBy?: string | User;
  resolvedDate?: Date;
  resolution?: string;
  
  comments: Array<{
    _id: string;
    userId: string | User;
    comment: string;
    createdAt: Date;
  }>;
  
  createdAt: Date;
  updatedAt: Date;
}

// Dashboard Types
export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  presentToday: number;
  absentToday: number;
  onLeaveToday: number;
  pendingLeaves: number;
  openTickets: number;
  monthlyPayroll: number;
}

export interface AttendanceTrend {
  date: string;
  present: number;
  absent: number;
  leave: number;
}

export interface DepartmentStats {
  department: string;
  employeeCount: number;
  presentToday: number;
}

// Notification Types
export interface Notification {
  _id: string;
  userId: string;
  type: 'leave_request' | 'leave_approved' | 'leave_rejected' | 'payroll_processed' | 'ticket_update' | 'announcement';
  title: string;
  message: string;
  read: boolean;
  link?: string;
  createdAt: Date;
}

// Form Types
export type EmployeeFormData = Partial<Employee>;
export type LeaveFormData = Partial<Leave>;
export type AttendanceFormData = Partial<Attendance>;
export type TicketFormData = Partial<Ticket>;
