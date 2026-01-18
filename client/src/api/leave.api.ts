import axiosInstance from './axios';
import type { Leave, LeaveBalance, ApiResponse, PaginatedResponse } from '@/types';

export const leaveApi = {
  // Get all leave requests
  getAll: async (params?: {
    page?: number;
    limit?: number;
    employeeId?: string;
    leaveType?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<PaginatedResponse<Leave>> => {
    const response = await axiosInstance.get<PaginatedResponse<Leave>>('/leave', { params });
    return response.data;
  },

  // Get leave by ID
  getById: async (id: string): Promise<ApiResponse<Leave>> => {
    const response = await axiosInstance.get<ApiResponse<Leave>>(`/leave/${id}`);
    return response.data;
  },

  // Apply for leave
  create: async (data: Partial<Leave>): Promise<ApiResponse<Leave>> => {
    const response = await axiosInstance.post<ApiResponse<Leave>>('/leave', data);
    return response.data;
  },

  // Update leave
  update: async (id: string, data: Partial<Leave>): Promise<ApiResponse<Leave>> => {
    const response = await axiosInstance.put<ApiResponse<Leave>>(`/leave/${id}`, data);
    return response.data;
  },

  // Approve leave
  approve: async (id: string): Promise<ApiResponse<Leave>> => {
    const response = await axiosInstance.put<ApiResponse<Leave>>(`/leave/${id}/approve`);
    return response.data;
  },

  // Reject leave
  reject: async (id: string, reason: string): Promise<ApiResponse<Leave>> => {
    const response = await axiosInstance.put<ApiResponse<Leave>>(`/leave/${id}/reject`, { rejectionReason: reason });
    return response.data;
  },

  // Cancel leave
  cancel: async (id: string): Promise<ApiResponse<Leave>> => {
    const response = await axiosInstance.put<ApiResponse<Leave>>(`/leave/${id}/cancel`);
    return response.data;
  },

  // Delete leave
  delete: async (id: string): Promise<ApiResponse> => {
    const response = await axiosInstance.delete<ApiResponse>(`/leave/${id}`);
    return response.data;
  },

  // Get leave balance
  getBalance: async (employeeId: string, year?: number): Promise<ApiResponse<LeaveBalance>> => {
    const response = await axiosInstance.get<ApiResponse<LeaveBalance>>(`/leave/balance/${employeeId}`, {
      params: { year },
    });
    return response.data;
  },

  // Get pending approvals
  getPendingApprovals: async (): Promise<ApiResponse<Leave[]>> => {
    const response = await axiosInstance.get<ApiResponse<Leave[]>>('/leave/pending-approvals');
    return response.data;
  },
};
