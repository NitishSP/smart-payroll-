import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/api';
import { queryKeys } from '@/lib/react-query';

export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.dashboard.stats,
    queryFn: () => dashboardApi.getStats(),
  });
}

export function useAttendanceTrends(params?: { days?: number }) {
  return useQuery({
    queryKey: queryKeys.dashboard.attendanceTrends(params),
    queryFn: () => dashboardApi.getAttendanceTrends(params || {}),
  });
}

export function useDepartmentStats() {
  return useQuery({
    queryKey: queryKeys.dashboard.departmentStats,
    queryFn: () => dashboardApi.getDepartmentStats(),
  });
}

export function useLeaveTrends(params?: { months?: number }) {
  return useQuery({
    queryKey: queryKeys.dashboard.leaveTrends(params),
    queryFn: () => dashboardApi.getLeaveTrends(params || {}),
  });
}

export function usePayrollSummary(params: { month: number; year: number }) {
  return useQuery({
    queryKey: ['dashboard', 'payroll-summary', params],
    queryFn: () => dashboardApi.getPayrollSummary(params),
    enabled: !!params.month && !!params.year,
  });
}
