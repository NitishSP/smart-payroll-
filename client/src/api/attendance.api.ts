import axiosInstance from './axios';
import type { Attendance, ApiResponse, AttendanceTrend } from '@/types';

// Define the actual API response structure
interface AttendanceListResponse {
  status: 'success';
  results: number;
  data: {
    attendance: Attendance[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export const attendanceApi = {
  // Get all attendance records
  getAll: async (params?: {
    page?: number;
    limit?: number;
    employeeId?: string;
    startDate?: string;
    endDate?: string;
    status?: string;
  }): Promise<AttendanceListResponse> => {
    const response = await axiosInstance.get<AttendanceListResponse>('/attendance', { params });
    return response.data;
  },

  // Get attendance by ID
  getById: async (id: string): Promise<ApiResponse<Attendance>> => {
    const response = await axiosInstance.get<ApiResponse<Attendance>>(`/attendance/${id}`);
    return response.data;
  },

  // Mark attendance (check-in)
  checkIn: async (data: {
    employeeId: string;
    location?: { latitude: number; longitude: number };
  }): Promise<ApiResponse<Attendance>> => {
    const response = await axiosInstance.post<ApiResponse<Attendance>>('/attendance/check-in', data);
    return response.data;
  },

  // Mark check-out
  checkOut: async (data: {
    employeeId: string;
    location?: { latitude: number; longitude: number };
  }): Promise<ApiResponse<Attendance>> => {
    const response = await axiosInstance.post<ApiResponse<Attendance>>('/attendance/check-out', data);
    return response.data;
  },

  // Manual attendance entry
  create: async (data: Partial<Attendance>): Promise<ApiResponse<Attendance>> => {
    const response = await axiosInstance.post<ApiResponse<Attendance>>('/attendance', data);
    return response.data;
  },

  // Update attendance
  update: async (id: string, data: Partial<Attendance>): Promise<ApiResponse<Attendance>> => {
    const response = await axiosInstance.put<ApiResponse<Attendance>>(`/attendance/${id}`, data);
    return response.data;
  },

  // Delete attendance
  delete: async (id: string): Promise<ApiResponse> => {
    const response = await axiosInstance.delete<ApiResponse>(`/attendance/${id}`);
    return response.data;
  },

  // Get attendance summary
  getSummary: async (params: {
    employeeId?: string;
    month: number;
    year: number;
  }): Promise<ApiResponse<{
    totalDays: number;
    presentDays: number;
    absentDays: number;
    leaveDays: number;
    holidays: number;
    weekOffs: number;
  }>> => {
    const response = await axiosInstance.get('/attendance/summary', { params });
    return response.data;
  },

  // Get attendance trends
  getTrends: async (params: {
    startDate: string;
    endDate: string;
  }): Promise<ApiResponse<AttendanceTrend[]>> => {
    const response = await axiosInstance.get<ApiResponse<AttendanceTrend[]>>('/attendance/trends', { params });
    return response.data;
  },

  // Bulk upload
  bulkUpload: async (data: Partial<Attendance>[]): Promise<ApiResponse> => {
    const response = await axiosInstance.post<ApiResponse>('/attendance/bulk-upload', { attendance: data });
    return response.data;
  },
};
