import axiosInstance from './axios';
import type { DashboardStats, ApiResponse } from '@/types';

export const dashboardApi = {
  // Get dashboard stats
  getStats: async (): Promise<ApiResponse<DashboardStats>> => {
    const response = await axiosInstance.get<ApiResponse<DashboardStats>>('/dashboard/stats');
    return response.data;
  },

  // Get attendance trends
  getAttendanceTrends: async (params: { days?: number }): Promise<ApiResponse> => {
    const response = await axiosInstance.get('/dashboard/attendance-trends', { params });
    return response.data;
  },

  // Get department stats
  getDepartmentStats: async (): Promise<ApiResponse> => {
    const response = await axiosInstance.get('/dashboard/department-stats');
    return response.data;
  },

  // Get leave trends
  getLeaveTrends: async (params: { months?: number }): Promise<ApiResponse> => {
    const response = await axiosInstance.get('/dashboard/leave-trends', { params });
    return response.data;
  },

  // Get payroll summary
  getPayrollSummary: async (params: { year: number }): Promise<ApiResponse> => {
    const response = await axiosInstance.get('/dashboard/payroll-summary', { params });
    return response.data;
  },
};
