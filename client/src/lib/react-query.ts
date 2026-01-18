import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 0,
    },
  },
});

// Query keys for consistency
export const queryKeys = {
  // Auth
  auth: ['auth'] as const,
  profile: ['auth', 'profile'] as const,

  // Employees
  employees: {
    all: ['employees'] as const,
    list: (params?: Record<string, unknown>) => ['employees', 'list', params] as const,
    detail: (id: string) => ['employees', id] as const,
    departments: ['employees', 'departments'] as const,
    designations: ['employees', 'designations'] as const,
  },

  // Attendance
  attendance: ['attendance'] as const,
  attendanceById: (id: string) => ['attendance', id] as const,
  attendanceSummary: (params: { employeeId?: string; month: number; year: number }) =>
    ['attendance', 'summary', params] as const,
  attendanceTrends: (params: { startDate: string; endDate: string }) =>
    ['attendance', 'trends', params] as const,

  // Leave
  leaves: ['leaves'] as const,
  leave: (id: string) => ['leaves', id] as const,
  leaveBalance: (employeeId: string, year?: number) => ['leaves', 'balance', employeeId, year] as const,
  pendingLeaves: ['leaves', 'pending'] as const,

  // Payroll
  payroll: ['payroll'] as const,
  payrollById: (id: string) => ['payroll', id] as const,

  // PF/ESIC
  pfEsic: ['pf-esic'] as const,
  pfEsicById: (id: string) => ['pf-esic', id] as const,
  pfEsicByMonth: (month: number, year: number) => ['pf-esic', 'month', month, year] as const,
  pendingChallans: ['pf-esic', 'pending-challans'] as const,

  // Tickets
  tickets: ['tickets'] as const,
  ticket: (id: string) => ['tickets', id] as const,

  // Dashboard
  dashboard: {
    stats: ['dashboard', 'stats'] as const,
    attendanceTrends: (params?: { days?: number }) => ['dashboard', 'attendance-trends', params] as const,
    departmentStats: ['dashboard', 'department-stats'] as const,
    leaveTrends: (params?: { months?: number }) => ['dashboard', 'leave-trends', params] as const,
    payrollSummary: (params: { month: number; year: number }) => ['dashboard', 'payroll-summary', params] as const,
  },
};
